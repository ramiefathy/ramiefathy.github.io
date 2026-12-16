# MARGIN//WAR right nasal ala v3.1

[Open the simulation](https://ramiefathy.com/apps/margin-war/)

The catalog uses the standalone build in `site/public/apps/margin-war/index.html`. This release retains the v3 save format, existing modes, offline assets and clinical limitations.

## Field and bench controls

- Open **Tools** on the edge of the field or tray. Press **Q** or right-click for the same menu at the pointer. Right-drag still orbits.
- Use **B** for Blot, **C** for Spot control and **X** for the previous instrument. With Blot or Spot selected, a middle-click switches between them. When pressing the other key during contact, lift before applying the new instrument. Selecting a tool does no work on its own.
- **W** opens the workspace list. Press the displayed number or choose a tab. **N** uses the enabled Next action or opens Workspaces. Final submission stays explicit.
- A complete cut spreads both pieces immediately. The optional Adjust instrument still allows manual changes. Division and spread share one undo step where undo is available. Existing slide calls and replay checkpoints keep their previous mounts.

## Release verification

- The standalone HTML is 11,526,603 bytes. Its SHA-256 is `e4b92e740e8d3c9cd0e58425e6e505785bc6c842f46a7bde9647788a9573ef12`.
- The v3.1 source package contains the editable app, shortcut tests, and bench regression tests. Use `npm ci`, `npm run build`, `npm test`, then `npm run test:shortcuts` with Python Playwright and Chromium installed. Set `ALA_URL` for deployment checks.
- The web build uses the site's embedded IBM Plex Sans font from `site/public/apps/shared/fonts/IBMPlexSans-Regular.woff2` under SIL OFL 1.1. Help and the atlas include asset credits and licensing.
- The original v3.0 web artifact had SHA-256 `175414c3f5184118cd69d0522d81d3bc1ecc40902107bbd538daaeac8d019e3b`. A previous draft remains [available separately](https://margin-war-reference-v2.pages.dev/).

The site retains noindex. Simulated sections are schematic, and model properties are uncalibrated. This is a practice simulation. Physical iPhone testing and clinical validation remain outstanding.
