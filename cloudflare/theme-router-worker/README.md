# Portfolio theme router (Cloudflare Pages + Worker Route)

## Recommended deployment: Cloudflare Pages + Worker Route

1. **Deploy the static site to Cloudflare Pages**
   - Connect this repository to a Cloudflare Pages project:
     - **Root directory:** `site`
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`
     - **Node.js version:** `22` (matches `site/package.json` engines)
   - Cloudflare Pages automatically reads `site/dist/_headers` (copied from `site/public/_headers`) on every static response — applying HSTS, CSP (`form-action 'self' mailto:`), `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` rules for private lectures, apps, and tools.
   - Attach **`ramiefathy.com`** and **`www.ramiefathy.com`** as custom domains on the Cloudflare Pages project with **Full (strict)** SSL/TLS.

2. **Deploy this Worker as a Cloudflare Route in front of Cloudflare Pages**
   - Deploy from `cloudflare/theme-router-worker/` via `wrangler deploy`.
   - Keep `ORIGIN_BASE` **unset** in `wrangler.toml`: the Worker binds to the `ramiefathy.com/*` and `www.ramiefathy.com/*` **routes** (not Worker Custom Domains) and forwards `fetch()` directly to the backing Cloudflare Pages custom domain.
   - Because the backing origin is Cloudflare Pages static hosting, `dist/_headers` is applied to every asset and themed edition HTML response, and the Worker preserves those security headers while adding `Cache-Control: private, no-store`, merged `Vary: Cookie, User-Agent`, `X-Site-Theme`, and the session cookie.

## Routing & caching behavior

- `GET`/`HEAD` on `www.ramiefathy.com` or plain HTTP canonicalize via `308` to `https://ramiefathy.com` before choosing an edition.
- The host-only session cookie (`rf_theme`) is server-managed. Only top-level `GET` navigations with both Fetch Metadata document headers (`Sec-Fetch-Mode: navigate`, `Sec-Fetch-Dest: document`) can establish or switch it; bots ignore switches and receive `DEFAULT_THEME`.
- Normal reloads (`Cache-Control: max-age=0`) preserve the active edition; hard reloads (`Cache-Control: no-cache` or `Pragma: no-cache`) re-roll to a different edition.
- Direct `/v/{console,clinic,stain}/` previews bypass assignment. Switches (`?theme=...`) on recognized pages or confirmed missing documents remove `theme` on the `302`. Existing sub-apps retain their queries.
- Themed HTML and 404 responses emit `Cache-Control: private, no-store` and strip `ETag`/`Last-Modified`. Ensure no Cloudflare Cache Rule ("Cache Everything") overrides these responses.
- Redirects outside the pinned origin are rejected; internal edition rewrites allow at most 4 same-edition hops. Confirm origin redirects, TLS, response types, and `_headers` security headers on staging before production cutover.

## Tests from the repository root

Install `site` dev dependencies first. The Worker test lives outside the default `cd site && npm test` discovery root, so run both:

```sh
(cd site && npm test)
site/node_modules/.bin/vitest run cloudflare/theme-router-worker/worker.test.mjs
```

After building `site/dist`, run `node verification/verify_fixes.mjs` with Chromium/Playwright installed in `site` (uses loopback only).
