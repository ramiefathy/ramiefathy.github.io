# MARGIN//WAR right nasal ala v3.2

[Open the simulation](https://ramiefathy.com/apps/margin-war/)

The catalog uses the standalone build in `site/public/apps/margin-war/index.html`. This release retains the v3 save format, existing modes, offline assets and clinical limitations.

## Microscope

- Case sections use masked H&E excerpts, assembled to match the mounted margin. Pan and zoom, compare levels, inspect ink, mark findings and compare the map during review. Levels and recuts use the case model. A persistent gap stays visible. Tissue detail may repeat. High zoom is digital.
- **Read a real Mohs section** opens a separate 2,032 × 2,032 pixel excerpt from a published frozen section of a neck specimen. Submit an independent reading. Guided and Independent modes then offer two labeled views. Assessment defers feedback. **Return to case** restores your view. Atlas readings have no effect on the simulated margin or case score.
- The simulator crops, adjusts stain colors and blends tissue from [Villiamsson et al., Figs. 1C, 6B and 6D](https://doi.org/10.1016/j.jdin.2026.07.004) and [Heckman et al., Fig. 3D](https://doi.org/10.1016/j.jdcr.2025.10.042). The separate drill displays original unmarked scan tiles from [Yoshitake et al., Fig. 3e](https://doi.org/10.1038/s41598-018-22264-2). These sources are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app and editable source include credits and limitations.

## Field and bench controls

- Open **Tools** on the edge of the field or tray. Press **Q** or right-click for the same menu at the pointer. Right-drag still orbits.
- Use **B** for Blot, **C** for Spot control and **X** for the previous instrument. With Blot or Spot selected, a middle-click switches between them. When pressing the other key during contact, lift before applying the new instrument. Selecting a tool does no work on its own.
- **W** opens the workspace list. Press the displayed number or choose a tab. **N** uses the enabled Next action or opens Workspaces. Final submission stays explicit.
- A complete cut spreads both pieces immediately. The optional Adjust instrument still allows manual changes. Division and spread share one undo step where undo is available. Existing slide calls and replay checkpoints keep their previous mounts.

## Release verification

- The standalone HTML is 13,289,134 bytes. Its SHA-256 is `7baba3d9b2fa21a018c338d53bd20c29b3f963a3dacb5ea4462bacea16a4f506`.
- The v3.2 source package contains the editable app, microscopy, shortcut and bench regression tests. Use `npm ci`, `npm run build`, `npm test`, `npm run test:slides`, then `npm run test:shortcuts` with Python Playwright and Chromium installed. Set `ALA_URL` for deployment checks.
- The web build uses the site's embedded IBM Plex Sans font from `site/public/apps/shared/fonts/IBMPlexSans-Regular.woff2` under SIL OFL 1.1. Help and the atlas include asset credits and licensing.
- The original v3.0 web artifact had SHA-256 `175414c3f5184118cd69d0522d81d3bc1ecc40902107bbd538daaeac8d019e3b`. A previous draft remains [available separately](https://margin-war-reference-v2.pages.dev/).

The site retains noindex. Case sections are simulated composites. Model properties are uncalibrated. This is a practice simulation. Physical iPhone testing and clinical validation remain outstanding.
