# Enforcing `site/public/_headers` in Production (`ramiefathy.com`)

## Problem (`SITE-02`)

`.github/workflows/pages.yml` builds `site/dist` and deploys via `actions/upload-pages-artifact@v3` + `actions/deploy-pages@v4` to GitHub Pages (`CNAME` -> `ramiefathy.com`).

- **GitHub Pages does not read or apply `site/public/_headers` (`site/dist/_headers`).**
- **Cloudflare DNS/Proxy in front of GitHub Pages does not parse an origin `_headers` file.**

Without migrating deployment to Cloudflare Pages or configuring Cloudflare Transform Rules / a Worker in front of GitHub Pages, the `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Robots-Tag` rules in `site/public/_headers` are not emitted in production HTTP responses.

> **Defense in depth:** Every unlisted static HTML page (and excluded `noindex` archive page in `docs/site-test-inventory.md`) also embeds `<meta name="robots" content="noindex, nofollow...">` directly in `<head>` (enforced by `site/src/security/unlisted-pages-no-links.test.ts`), so crawler opt-out still holds in HTML even if a host drops `X-Robots-Tag`. However, HTTP security headers (`CSP`, `HSTS`, `X-Frame-Options`, `Permissions-Policy`, `X-Content-Type-Options`) require edge or hosting enforcement.

---

## Option A (Recommended): Deploy `site/dist` to Cloudflare Pages

Cloudflare Pages natively parses `site/dist/_headers` (copied from `site/public/_headers` during `npm --prefix site run build`) on every response, including `! Header-Name` overrides.

### 1. Cloudflare Pages Project Settings (Git Integration or Direct Upload)
If using Cloudflare Pages Git integration (or `cloudflare/wrangler-action` in `.github/workflows/`):
- **Production branch:** `master`
- **Build command:** `npm --prefix site ci && npm run site:build`
- **Build output directory:** `site/dist`
- **Root directory:** `/` (repository root)
- **Node.js version:** match `.nvmrc` (`NODE_VERSION` env var, e.g. `22`)

Or via GitHub Actions (`wrangler pages deploy`):
```yaml
- name: Deploy to Cloudflare Pages
  uses: cloudflare/wrangler-action@v3
  with:
    apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
    accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
    command: pages deploy site/dist --project-name=ramiefathy-site --branch=${{ github.ref_name }}
```

### 2. Custom Domain Cutover (`ramiefathy.com`)
1. In Cloudflare Dashboard -> **Workers & Pages** -> `ramiefathy-site` -> **Custom domains**, add `ramiefathy.com` (and `www.ramiefathy.com` if used).
2. Remove or replace the legacy GitHub Pages A/CNAME DNS records pointing `ramiefathy.com` to GitHub Pages (`185.199.108-111.153` / `ramiefathy.github.io`) with the Cloudflare Pages custom-domain CNAME record (`ramiefathy-site.pages.dev`).
3. Confirm SSL/TLS mode is **Full (strict)** and **Always Use HTTPS** is enabled.
4. Once live, disable the GitHub Pages deployment trigger (or switch `.github/workflows/pages.yml` to deploy to Cloudflare Pages) so both hosts do not diverge.

### 3. Cloudflare Pages `_headers` Caveat (Merged vs Replaced Headers)
Cloudflare Pages merges headers across all matching path patterns unless `! Header-Name` is placed before the override. `site/public/_headers` uses `! Content-Security-Policy` on path-specific CSP blocks (`/apps/dermatology-scribe/*`, `/apps/dermatology-scribe/test-ui-enhancements.html`, `/music/listening-history/`, `/music/listening-history/*`, `/dermie-mockups.html`, `/research/icd-dashboard/*`, `/reports/cxcl5-cxcr2/*`) so narrower CSPs replace `/*` cleanly instead of intersecting with it.

---

## Option B (If Remaining on GitHub Pages Origin): Cloudflare Transform Rules

If `ramiefathy.com` remains backed by GitHub Pages behind Cloudflare Proxy (orange cloud), configure **Rules -> Transform Rules -> Modify Response Header** in the Cloudflare Zone (`ramiefathy.com`):

### 1. Global Security Headers Rule (`All incoming requests`)
Set static response headers matching `site/public/_headers` lines 1–7:
- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `SAMEORIGIN`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `microphone=(), camera=(), geolocation=()`
- `Content-Security-Policy`:
  ```text
  default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://*; font-src 'self' https://fonts.gstatic.com data:; media-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' https: wss:; frame-src 'self' https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'
  ```

### 2. Scribe Permissions & CSP Override Rule
When `starts_with(http.request.uri.path, "/apps/dermatology-scribe/")`:
- **Set static** `Permissions-Policy`: `microphone=(self), camera=(), geolocation=()`
- **Set static** `Content-Security-Policy`:
  ```text
  default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' https: wss: http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:*; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
  ```

### 3. Consolidated Unlisted `X-Robots-Tag` Rule
Cloudflare Free zones have a Transform Rule count limit, so combine all unlisted paths into a single Modify Response Header rule:
- Expression:
  ```text
  starts_with(http.request.uri.path, "/strategy/egypt-ai-portfolio") or
  starts_with(http.request.uri.path, "/lectures/neutrophilic-dermatoses-2026-05-07") or
  starts_with(http.request.uri.path, "/lectures/learning-machines-2026-06-03") or
  starts_with(http.request.uri.path, "/apps/dermie-vc-prep-rf-20260514-x7q9m2") or
  starts_with(http.request.uri.path, "/apps/countcraft-blackjack-academy") or
  starts_with(http.request.uri.path, "/teaching/craniopharyngioma-7e9c4b2a") or
  starts_with(http.request.uri.path, "/study/euretina-2026-9c4e7a2b") or
  starts_with(http.request.uri.path, "/study/mcq-benchmark-dashboard") or
  starts_with(http.request.uri.path, "/mcq-eval") or
  starts_with(http.request.uri.path, "/tasks") or
  http.request.uri.path eq "/taskboard.html" or
  http.request.uri.path eq "/dermie-mockups.html" or
  starts_with(http.request.uri.path, "/research/chart-biopsy-pipeline-51616c580f") or
  starts_with(http.request.uri.path, "/research/field-notes-7c9f2e4a") or
  starts_with(http.request.uri.path, "/research/icd-dashboard") or
  starts_with(http.request.uri.path, "/reports/cxcl5-cxcr2") or
  starts_with(http.request.uri.path, "/tools/rx-88b7pf8328") or
  starts_with(http.request.uri.path, "/tools/dnd-l20-console-f2c7a9") or
  starts_with(http.request.uri.path, "/apps/dermpath-roi-editor") or
  starts_with(http.request.uri.path, "/apps/dermpath-before-after")
  ```
- **Set static** `X-Robots-Tag`: `noindex, nofollow, noarchive`

---

## Post-Deploy Verification

Run these checks against production after migrating to Cloudflare Pages or enabling Cloudflare Transform Rules:

```bash
# 1. Global security headers on root
curl -sSI https://ramiefathy.com/ | grep -iE '^(strict-transport-security|x-content-type-options|x-frame-options|referrer-policy|permissions-policy|content-security-policy):'

# 2. Scribe directory & index share microphone + localhost ws/http CSP without wildcard http:/ws:
curl -sSI https://ramiefathy.com/apps/dermatology-scribe/ | grep -iE '^(permissions-policy|content-security-policy):'

# 3. Unlisted static routes emit X-Robots-Tag
for path in /tasks/ /study/mcq-benchmark-dashboard/ /mcq-eval/ /research/field-notes-7c9f2e4a/ /tools/dnd-l20-console-f2c7a9/; do
  echo "=== $path ==="
  curl -sSI "https://ramiefathy.com${path}" | grep -i '^x-robots-tag:'
done
```
