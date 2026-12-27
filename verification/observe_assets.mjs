export function observeAssets(page, missing) {
  page.on('response', (r) => { if (r.status() >= 400) missing.add(new URL(r.url()).pathname); });
  page.on('requestfailed', request => {
    const error = request.failure()?.errorText || 'unknown failure';
    // Chromium cancels outstanding requests when we leave a route or close a page.
    if (error !== 'net::ERR_ABORTED') missing.add(`${new URL(request.url()).pathname}: ${error}`);
  });
}