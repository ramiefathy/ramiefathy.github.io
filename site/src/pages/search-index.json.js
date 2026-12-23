import { buildSearchIndex } from '../themes/stain/lib/buildSearchIndex.js';

export function GET() {
  return new Response(JSON.stringify(buildSearchIndex()), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
