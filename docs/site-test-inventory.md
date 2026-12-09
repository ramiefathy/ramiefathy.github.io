# Site/App Test Inventory (Canonical)

This document is the **single source of truth** for which user-facing pages/apps are considered part of the deployed site surface and therefore **must** be covered by automated checks (Playwright E2E and/or Vitest policy tests).

## Why this exists
- Prevents drift between:
  - Astro routes in `site/src/pages/**`
  - Legacy static HTML apps shipped from `site/public/apps/**`
  - What our test suite actually covers in `site/tests/**` and `site/src/security/**`
- Makes “what we ship” explicit and reviewable during PRs.

## When to update
Update this inventory **whenever** you:
- Add/remove/rename an Astro route under `site/src/pages/**`
- Add/remove/rename a shipped legacy HTML app under `site/public/apps/**` (excluding `site/public/apps/vendor/**`)
- Change canonical URLs for externally hosted apps (e.g., Clinisched, Skinoculars)

## Canonical machine-readable inventory
The JSON below is what tests parse and enforce. Treat it as the contract.

```json
{
  "astroRoutes": [
    "/",
    "/about",
    "/apps",
    "/apps/rheum-derm-medication-dashboard/",
    "/research",
    "/research/dermoscopy-llm-dashboard",
    "/blog",
    "/contact",
    "/legacy"
  ],
  "specialRoutes": {
    "notFound": "/404"
  },
  "mindmapTopics": {
    "sourceDir": "site/src/data/mindmaps",
    "routePrefix": "/apps/mindmaps/",
    "derivation": "Derived from directories under mindmapTopics.sourceDir at test runtime (no hardcoded topic list here)."
  },
  "legacyHtmlApps": [
    {
      "label": "Legacy apps index",
      "route": "/apps/legacy/index.html",
      "file": "site/public/apps/legacy/index.html",
      "category": "legacy-index",
      "requiresDownloads": false
    },
    {
      "label": "MindMaps (CTCL)",
      "route": "/apps/MindMaps/CTCL/CTCLMindMaps.html",
      "file": "site/public/apps/MindMaps/CTCL/CTCLMindMaps.html",
      "category": "mindmaps-legacy",
      "requiresDownloads": false
    },
    {
      "label": "MindMaps (Psoriasis)",
      "route": "/apps/MindMaps/Psoriasis/PsoriasisMindMaps.html",
      "file": "site/public/apps/MindMaps/Psoriasis/PsoriasisMindMaps.html",
      "category": "mindmaps-legacy",
      "requiresDownloads": false
    },
    {
      "label": "MindMaps (Alopecia)",
      "route": "/apps/MindMaps/Alopecia/AlopeciaMindMaps.html",
      "file": "site/public/apps/MindMaps/Alopecia/AlopeciaMindMaps.html",
      "category": "mindmaps-legacy",
      "requiresDownloads": false
    },
    {
      "label": "PDF Studio",
      "route": "/apps/pdf-studio.html",
      "file": "site/public/apps/pdf-studio.html",
      "category": "pdf-tools",
      "requiresDownloads": true
    },
    {
      "label": "PDF Merger (legacy redirect)",
      "route": "/apps/PDF%20Merger.html",
      "file": "site/public/apps/PDF Merger.html",
      "category": "pdf-tools",
      "requiresDownloads": true,
      "redirectTo": "/apps/pdf-studio.html?tool=assemble"
    },
    {
      "label": "PDF Splitter (legacy redirect)",
      "route": "/apps/PDF%20Splitter.html",
      "file": "site/public/apps/PDF Splitter.html",
      "category": "pdf-tools",
      "requiresDownloads": true,
      "redirectTo": "/apps/pdf-studio.html?tool=extract"
    },
    {
      "label": "Text Extractor (legacy redirect)",
      "route": "/apps/textExtractor.html",
      "file": "site/public/apps/textExtractor.html",
      "category": "pdf-tools",
      "requiresDownloads": true,
      "redirectTo": "/apps/pdf-studio.html?tool=textextract"
    },
    {
      "label": "WoundCare Webpages",
      "route": "/apps/WoundCareWebpages.html",
      "file": "site/public/apps/WoundCareWebpages.html",
      "category": "woundcare",
      "requiresDownloads": false
    },
    {
      "label": "Biologic Monitoring Dashboard",
      "route": "/apps/biologic-monitoring-dashboard/index.html",
      "file": "site/public/apps/biologic-monitoring-dashboard/index.html",
      "category": "dashboard",
      "requiresDownloads": true
    },
    {
      "label": "Diloti Table Guide",
      "route": "/apps/diloti/",
      "file": "site/public/apps/diloti/index.html",
      "category": "game-guide",
      "requiresDownloads": false,
      "requiresPageTools": false
    },
    {
      "label": "DermatoTarget Atlas",
      "route": "/apps/dermatotarget-atlas/",
      "file": "site/public/apps/dermatotarget-atlas/index.html",
      "category": "research-dashboard",
      "requiresDownloads": true
    },
    {
      "label": "Dermpath Kodachromes Board Review",
      "route": "/apps/dermpath-kodachromes/",
      "file": "site/public/apps/dermpath-kodachromes/index.html",
      "category": "dermpath-kodachromes",
      "requiresDownloads": false,
      "requiresPageTools": false
    },
    {
      "label": "Dermpath Board Review (redirect)",
      "route": "/apps/dermpath-board-review/",
      "file": "site/public/apps/dermpath-board-review/index.html",
      "category": "dermpath-kodachromes",
      "requiresDownloads": false,
      "requiresPageTools": false,
      "redirectTo": "/apps/dermpath-kodachromes/"
    },
    {
      "label": "Rheum\u2013Derm Clinical Trials Evidence Dashboard",
      "route": "/apps/rheum-derm-clinical-trials/",
      "file": "site/public/apps/rheum-derm-clinical-trials/index.html",
      "category": "clinical-reference",
      "requiresDownloads": false,
      "requiresPageTools": false
    },
    {
      "label": "Rheum\u2013Derm Immune Atlas (redirect to rheumderm.ramiefathy.com)",
      "route": "/apps/rheum-derm-immune-atlas/",
      "file": "site/public/apps/rheum-derm-immune-atlas/index.html",
      "category": "clinical-reference",
      "requiresDownloads": false,
      "requiresPageTools": false,
      "redirectTo": "https://rheumderm.ramiefathy.com/"
    },
    {
      "label": "Dermatopathology Differentials (legacy)",
      "route": "/apps/dermatopathology-differentials.html",
      "file": "site/public/apps/dermatopathology-differentials.html",
      "category": "dermpath-legacy",
      "requiresDownloads": true
    },
    {
      "label": "Dermatopathology Navigator (archived prototype redirect)",
      "route": "/apps/dermatopathology-modern/index.html",
      "file": "site/public/apps/dermatopathology-modern/index.html",
      "category": "dermpath-modern",
      "requiresDownloads": false,
      "redirectTo": "/apps/dermatopathology-modern/index-fixed.html"
    },
    {
      "label": "Dermatopathology Navigator (index-fixed)",
      "route": "/apps/dermatopathology-modern/index-fixed.html",
      "file": "site/public/apps/dermatopathology-modern/index-fixed.html",
      "category": "dermpath-modern",
      "requiresDownloads": false
    },
    {
      "label": "Dermatology Scribe (RAMIE)",
      "route": "/apps/dermatology-scribe/index.html",
      "file": "site/public/apps/dermatology-scribe/index.html",
      "category": "scribe",
      "requiresDownloads": true
    },
    {
      "label": "Dermatology Scribe (UI enhancements test)",
      "route": "/apps/dermatology-scribe/test-ui-enhancements.html",
      "file": "site/public/apps/dermatology-scribe/test-ui-enhancements.html",
      "category": "scribe",
      "requiresDownloads": false
    }
  ],
  "publicStaticPages": [
    {
      "label": "Ludic Self-Portrait (Games essay)",
      "route": "/games/",
      "file": "site/public/games/index.html",
      "category": "essay"
    },
    {
      "label": "Sonic Self-Portrait (Music essay)",
      "route": "/music/",
      "file": "site/public/music/index.html",
      "category": "essay"
    },
    {
      "label": "Listening History companion",
      "route": "/music/listening-history/",
      "file": "site/public/music/listening-history/index.html",
      "category": "essay"
    }
  ],
  "externalApps": [
    {
      "slug": "scheduler-pro",
      "canonicalUrl": "https://clinisched.ramiefathy.com/",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/src/pages/apps/index.astro",
        "apps/index.html",
        "apps/Scheduler.html"
      ]
    },
    {
      "slug": "rheum-derm-immune-atlas",
      "canonicalUrl": "https://rheumderm.ramiefathy.com/",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/public/apps/rheum-derm-immune-atlas/index.html"
      ]
    },
    {
      "slug": "skinoculars",
      "canonicalUrl": "https://skinoculars.ramiefathy.com/",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/src/pages/apps/index.astro"
      ]
    },
    {
      "slug": "skinscores",
      "canonicalUrl": "https://www.skinscores.com",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/src/pages/apps/index.astro"
      ]
    },
    {
      "slug": "margin-war-reference-v2",
      "canonicalUrl": "https://margin-war-reference-v2.pages.dev/?case=ala&mode=reference-v2&seed=424242",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/src/pages/apps/index.astro"
      ]
    },
    {
      "slug": "ksa-sovereign-credit-analytics",
      "canonicalUrl": "https://ksa-credit.ramiefathy.com/",
      "surfacesToCheck": [
        "site/src/data/apps.json",
        "site/src/pages/apps/index.astro",
        "docs/ksa-credit-subdomain.md"
      ]
    }
  ],
  "excludedOnPurpose": [
    "site/public/apps/vendor/** (vendored libraries + upstream test/demo pages, not part of our product surface)",
    "site/public/apps/dermie-vc-prep-rf-20260514-x7q9m2/demo/** (internal demo subpages under inventoried unlisted /apps/dermie-vc-prep-rf-20260514-x7q9m2/)",
    "site/public/assets/** (static asset helpers and documentation files such as assets/public/documents/README.html)",
    "site/public/TOS/index.html (legal policy stub, noindex)",
    "site/public/privacy/index.html (legal policy stub, noindex)",
    "site/public/taskboard.html (legacy redirect stub to /tasks/)",
    "site/public/dermie-mockups.html (standalone design mockup archive, noindex in _headers)",
    "site/public/research/icd-dashboard/index.html (standalone archive with external CDN deps, noindex in _headers)",
    "site/public/reports/cxcl5-cxcr2/index.html (standalone status report, noindex in _headers)",
    "root-level ./apps/** duplicates that are not shipped by Astro (non-canonical; keep for historical archive only)"
  ],
  "unlistedStaticPages": [
    {
      "label": "EURETINA 2026 Study Guide (unlisted)",
      "route": "/study/euretina-2026-9c4e7a2b/",
      "file": "site/public/study/euretina-2026-9c4e7a2b/index.html",
      "category": "study-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Craniopharyngioma Pathway Explorer (unlisted)",
      "route": "/teaching/craniopharyngioma-7e9c4b2a/",
      "file": "site/public/teaching/craniopharyngioma-7e9c4b2a/index.html",
      "category": "teaching-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Taskboard (unlisted)",
      "route": "/tasks",
      "file": "site/public/tasks/index.html",
      "category": "internal-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "MCQ benchmark dashboard (unlisted)",
      "route": "/study/mcq-benchmark-dashboard/",
      "file": "site/public/study/mcq-benchmark-dashboard/index.html",
      "category": "research-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "MCQ evaluation dashboard (unlisted)",
      "route": "/mcq-eval/",
      "file": "site/public/mcq-eval/index.html",
      "category": "research-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Neutrophilic dermatoses lecture video (unlisted)",
      "route": "/lectures/neutrophilic-dermatoses-2026-05-07/",
      "file": "site/public/lectures/neutrophilic-dermatoses-2026-05-07/index.html",
      "category": "lecture-unlisted",
      "requiresDownloads": true
    },
    {
      "label": "Learning Machines lecture (unlisted)",
      "route": "/lectures/learning-machines-2026-06-03/",
      "file": "site/public/lectures/learning-machines-2026-06-03/index.html",
      "category": "lecture-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "dermie VC prep (unlisted)",
      "route": "/apps/dermie-vc-prep-rf-20260514-x7q9m2/",
      "file": "site/public/apps/dermie-vc-prep-rf-20260514-x7q9m2/index.html",
      "category": "internal-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Countcraft blackjack academy (unlisted)",
      "route": "/apps/countcraft-blackjack-academy/",
      "file": "site/public/apps/countcraft-blackjack-academy/index.html",
      "category": "internal-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Research field notes (unlisted, noindex)",
      "route": "/research/field-notes-7c9f2e4a/",
      "file": "site/public/research/field-notes-7c9f2e4a/index.html",
      "category": "research-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Chart Biopsy integrated pipeline (unlisted)",
      "route": "/research/chart-biopsy-pipeline-51616c580f/",
      "file": "site/public/research/chart-biopsy-pipeline-51616c580f/index.html",
      "category": "research-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Chart Biopsy rubric criteria reference (unlisted)",
      "route": "/research/chart-biopsy-pipeline-51616c580f/rubrics.html",
      "file": "site/public/research/chart-biopsy-pipeline-51616c580f/rubrics.html",
      "category": "research-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Dermpath Board Review Annotated ROI Editor (unlisted)",
      "route": "/apps/dermpath-roi-editor/",
      "file": "site/public/apps/dermpath-roi-editor/index.html",
      "category": "internal-unlisted",
      "requiresDownloads": false
    },
    {
      "label": "Dermpath Board Review Before/After Report (unlisted)",
      "route": "/apps/dermpath-before-after/",
      "file": "site/public/apps/dermpath-before-after/index.html",
      "category": "internal-unlisted",
      "requiresDownloads": false
    }
,
    {
      "label": "PsO-PsA therapy compendium (unlisted, password-protected; published by ramiefathy/psopsa-algo)",
      "route": "/tools/rx-88b7pf8328/",
      "file": "site/public/tools/rx-88b7pf8328/index.html",
      "category": "clinical-unlisted",
      "requiresDownloads": false
    }
  ],
  "unlistedAstroRoutes": [
    {
      "label": "Egypt AI opportunity portfolio (unlisted)",
      "route": "/strategy/egypt-ai-portfolio",
      "file": "site/src/pages/strategy/egypt-ai-portfolio.astro",
      "category": "strategy-unlisted",
      "requiresDownloads": true,
      "allowedLinkFiles": [
        "site/src/components/EgyptPortfolioDashboard.jsx"
      ]
    },
    {
      "label": "Egypt AI portfolio podcast series (unlisted)",
      "route": "/strategy/egypt-ai-portfolio/podcast",
      "file": "site/src/pages/strategy/egypt-ai-portfolio/podcast.astro",
      "category": "strategy-unlisted",
      "requiresDownloads": true,
      "allowedLinkFiles": [
        "site/src/components/EgyptPortfolioDashboard.jsx"
      ]
    },
    {
      "label": "Table Ledger D&D Character Console (unlisted)",
      "route": "/tools/dnd-l20-console-f2c7a9/",
      "file": "site/src/pages/tools/dnd-l20-console-f2c7a9/index.html.ts",
      "sourceFile": "tools/dnd-l20-console-f2c7a9/index.html",
      "category": "tools-unlisted",
      "requiresDownloads": false
    }
  ]
}
```

## Clinical safety regression coverage (2026-09-04)

`site/tests/clinical-reference-safety.spec.ts` exercises the monitoring reference's
fail-closed loader, blocked storage, encounter checklist clearing, clipboard failures,
source-preserving exports, table safety details, mobile layout/touch, shared-shell
state/focus behavior, and scribe provisional-output rejection.
`site/src/utils/clinicalSafety.test.js` validates all 23 monitoring records, targeted
clinical corrections, CSV injection defenses and the vendored spreadsheet provenance
and export round trip. These checks establish implementation contracts, **not full
clinical validation**. See `docs/audits/2026-09-04-clinical-app-audit.md`.
