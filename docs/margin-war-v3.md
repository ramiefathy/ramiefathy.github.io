# MARGIN//WAR right nasal ala v3.3

[Open the simulation](https://ramiefathy.com/apps/margin-war/)

The website uses two files under `site/public/apps/margin-war/`. Deploy both as a unit. The web build loads the image module when preparing or opening mounted sections. The source package can also build a standalone HTML file for offline use.

## Microscope

- Case 01 models infiltrative BCC of the right nasal ala. The biopsy link opens a published example of that growth pattern. The neck-specimen exercise, chart photographs and linked toe case are separate from the simulated patient.
- This release places tumor on the submitted deep and peripheral faces where the excision intersects a modeled strand. A cut can divide a focus across reading groups. A fold or tear can obscure some bearings. A negative strip can leave disease in an unsampled bed. The slide, map and debrief share the same specimen coordinates. Existing saved stages retain their original assignments.
- The renderer uses native image fields at high zoom and prefiltered overviews. It aligns the fields to specimen geometry and adjusts stain and contrast. Tissue patterns can repeat. Levels and recuts are synthetic. Display zoom has no physical calibration.
- Image credit goes to the [Human Protein Atlas, v26.0, normal skin 2158](https://v26.proteinatlas.org/learn/dictionary/normal/skin#Normal-skin), [Uhlén et al.](https://doi.org/10.1126/science.1260419), and [Villiamsson et al., Figs. 1C and 6D](https://doi.org/10.1016/j.jdin.2026.07.004). The background includes paraffin reference material. The BCC and benign follicle examples come from Mohs frozen sections. The unmarked exercise uses a separate [Yoshitake et al. scan excerpt, Fig. 3e](https://doi.org/10.1038/s41598-018-22264-2). These images are used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Field and bench controls

- Open **Tools** on the edge of the field or tray. Press **Q** or right-click for the same menu at the pointer. Right-drag still orbits.
- Use **B** for Blot, **C** for Spot control and **X** for the previous instrument. With Blot or Spot selected, a middle-click switches between them. When pressing the other key during contact, lift before applying the new instrument. Selecting a tool does no work on its own.
- **W** opens the workspace list. Press the displayed number or choose a tab. **N** uses the enabled Next action or opens Workspaces. Final submission stays explicit.
- A complete cut spreads both pieces immediately. The optional Adjust instrument still allows manual changes. Division and spread share one undo step where undo is available. Existing slide calls and replay checkpoints keep their previous mounts.

## Release verification

- `index.html` has SHA-256 `512006a7988cdc0df190c6e2b8e2f9044e0267410c1351cbdfcb97e28436984c`.
- `tissue-a35ee70c0637.js` has SHA-256 `a35ee70c0637113c26b512986320b1a11066b68b117c739979598a2f5266ce00`.
- Rebuild the v3.3 editable source with `npm ci` and `npm run build`. Run `npm test`, `npm run test:slides` and `python tests/alignment.py --extended` with Python Playwright and Chromium installed. The extended test exercises mounted margins, masks, marks and patient mapping. Set `ALA_URL` for end-to-end deployment checks.
- The web build uses the site's embedded IBM Plex Sans font from `site/public/apps/shared/fonts/IBMPlexSans-Regular.woff2` under SIL OFL 1.1. Help and the atlas include asset credits and licensing.
- The original v3.0 web artifact had SHA-256 `175414c3f5184118cd69d0522d81d3bc1ecc40902107bbd538daaeac8d019e3b`. A previous draft remains [available separately](https://margin-war-reference-v2.pages.dev/).

The site retains noindex. Case sections are simulated composites. Model properties are uncalibrated. This is a practice simulation. Physical iPhone testing and clinical validation remain outstanding.
