import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { handleRequest } from '../cloudflare/theme-router-worker/worker.js';

const dist = path.resolve(import.meta.dirname, '../site/dist');
const csp = fs.readFileSync(path.join(dist, '_headers'), 'utf8')
  .match(/^\s*Content-Security-Policy: (.+)$/m)?.[1];
if (!csp) throw new Error('Expected the portfolio CSP in site/dist/_headers');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon',
  '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
};

function localFile(request) {
  const url = new URL(request.url);
  let file = path.resolve(dist, '.' + decodeURIComponent(url.pathname));
  if (file !== dist && !file.startsWith(dist + path.sep)) return new Response(null, { status: 403 });
  if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) file = path.join(file, 'index.html');
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile() ||
      !fs.realpathSync(file).startsWith(fs.realpathSync(dist) + path.sep)) {
    return new Response(null, { status: 404 });
  }
  const ext = path.extname(file).toLowerCase();
  const headers = new Headers({
    'Content-Type': types[ext] || 'application/octet-stream', Vary: 'Accept-Encoding',
    ETag: '"local"', 'Last-Modified': fs.statSync(file).mtime.toUTCString(),
  });
  if (ext === '.html') headers.set('Content-Security-Policy', csp);
  return new Response(request.method === 'HEAD' ? null : fs.readFileSync(file), { headers });
}

// No network fetcher: origin traffic stays on disk even for redirect tests.
export async function startServer(port = 0, onRequest = () => {}) {
  const server = http.createServer(async (req, res) => {
    try {
      const origin = `http://127.0.0.1:${server.address().port}`;
      const input = new Request(origin + req.url, { method: req.method, headers: req.headers });
      onRequest(input);
      const output = await handleRequest(input, {}, { fetcher: localFile });
      const headers = Object.fromEntries(output.headers);
      if (output.headers.has('set-cookie')) headers['set-cookie'] = output.headers.getSetCookie();
      res.writeHead(output.status, headers);
      res.end(Buffer.from(await output.arrayBuffer()));
    } catch (err) {
      console.error(err);
      res.writeHead(500); res.end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve));
  return { base: `http://127.0.0.1:${server.address().port}`, close() { server.close(); server.closeAllConnections(); } };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { base } = await startServer(Number(process.env.PORT || 4325));
  console.log(`LOCAL_WORKER_READY ${base}`);
}
