import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSearchIndex } from '../themes/stain/lib/buildSearchIndex.js';
import { toBibTeX, toRIS, toEndNote, parseAuthors } from '../themes/stain/lib/citations.js';
import { serialize as clinicSerialize, citationKey as clinicKey } from '../themes/clinic/components/citations.js';
import { THEMES as SWITCHER_THEMES } from '../themes/shared/ThemeSwitcher.jsx';
import {
  THEMES as WORKER_THEMES,
  COOKIE_NAME,
  handleRequest,
  isHardReload,
  isThemedRoute,
  parseThemeCookie,
  pickTheme,
} from '../../../cloudflare/theme-router-worker/worker.js';
import { publications } from '../data/publications.js';
import apps from '../data/apps.json';

const SITE_ROOT = path.resolve(import.meta.dirname, '../..');
const navigation = { 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Dest': 'document' };
const REPO_ROOT = path.resolve(SITE_ROOT, '..');

function mockFetcher(handler: (req: Request) => Response | Promise<Response>) {
  const seen: Array<{ url: string; method: string; headers: Record<string, string> }> = [];
  const fn = async (input: RequestInfo | URL) => {
    const req = input instanceof Request ? input : new Request(input);
    seen.push({
      url: req.url,
      method: req.method,
      headers: Object.fromEntries(req.headers.entries()),
    });
    return handler(req);
  };
  (fn as typeof fn & { seen: typeof seen }).seen = seen;
  return fn as typeof fn & { seen: typeof seen };
}

describe('Multi-theme architecture & security contracts', () => {
  it('names routes, cookies, and ThemeSwitcher exclusively after design themes (never model names)', () => {
    expect(WORKER_THEMES).toEqual(['console', 'clinic', 'stain']);
    expect(SWITCHER_THEMES.map((t) => t.id)).toEqual(['console', 'clinic', 'stain']);

    const modelNameRe = /\b(astra|opus|gpt|claude|anthropic|openai)\b/i;
    const switcherSrc = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/shared/ThemeSwitcher.jsx'), 'utf8');
    const workerSrc = fs.readFileSync(path.join(REPO_ROOT, 'cloudflare/theme-router-worker/worker.js'), 'utf8');

    expect(switcherSrc).not.toMatch(modelNameRe);
    expect(workerSrc).not.toMatch(modelNameRe);
    expect(COOKIE_NAME).toBe('rf_theme');
  });

  it('keeps bios, affiliations and search metadata free of private contacts and design attribution', () => {
    // Policy applies to portfolio copy, not provider comparisons in sibling apps.
    const employer = /\b(?:deep\s*mind|open\s*ai|meta|anthropic)\b/i;
    const model = /\b(?:astra|opus|gpt|claude)\b/i;
    const phone = /(?:^|[^\d])(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]\d{4}\b/;
    const street = /\b\d{1,5}\s+(?:[a-z]+\s+){1,4}(?:ave(?:nue)?|st(?:reet)?|rd|road|dr(?:ive)?|blvd|lane)\b/i;
    // Only the intended public mailbox may be present. Generic pattern covers
    // hospital, university and other institutional domains without real examples.
    const email = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi;
    const profile = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src/data/profile.json'), 'utf8'));
    const mailbox = profile.contact.email.replace(/^mailto:/, '');
    expect(mailbox).toMatch(/^[\w.+-]+@gmail\.com$/i);
    function check(text: string) {
      expect(text).not.toMatch(phone);
      expect(text).not.toMatch(street);
      expect((text.match(email) || []).every((address) => address === mailbox)).toBe(true);
      expect(text).not.toMatch(employer);
      expect(text).not.toMatch(model);
    }
    for (const rel of ['src/data/profile.json', 'src/data/skills.json', 'src/data/timeline.json',
      'src/data/apps.json', 'src/data/blog.json', 'src/pages/about.astro', 'src/pages/index.astro',
      'src/pages/v/stain/about.astro', 'src/themes/clinic/components/About.jsx',
      'src/themes/clinic/components/Home.jsx', 'src/themes/stain/components/FieldHero.jsx',
      'src/components/FieldHero.jsx']) {
      check(fs.readFileSync(path.join(SITE_ROOT, rel), 'utf8')
        .replace(/import\.meta\b/g, '').replace(/\bclass(?:Name)?="[^"]*"/g, ''));
    }
    // Only the two genuine scientific titles may mention a model. Never exempt
    // other fields of a paper or user-facing keywords, URLs or affiliation text.
    const scientific = new Set(publications.filter(p => /GPT-4 Vision|GPT models/.test(p.title)).map(p => p.title));
    expect(scientific.size).toBe(2);
    for (const { title, ...metadata } of publications) {
      check(JSON.stringify(metadata));
      check(scientific.has(title) ? title.replace(/GPT-4 Vision|GPT models/g, '') : title);
    }
    for (const { label, ...metadata } of buildSearchIndex().items) {
      expect(JSON.stringify(metadata)).not.toMatch(/\b(?:gemini|chatgpt)\b/i);
      check(JSON.stringify(metadata));
      if (metadata.group !== 'Publications' || !scientific.has(label)) check(label);
    }
    check(JSON.stringify(SWITCHER_THEMES));
  });

  it('excludes unlisted and inactive apps from /search-index.json payload', () => {
    const index = buildSearchIndex();
    const hidden = apps.filter((a) => a.listed === false || a.status !== 'active');
    expect(hidden.length).toBeGreaterThan(0);

    const serialized = JSON.stringify(index);
    for (const entry of hidden) {
      expect(serialized).not.toContain(entry.slug);
      expect(serialized).not.toContain(entry.href);
    }
    expect(index.items.length).toBeGreaterThan(20);
    expect(Object.keys(index)).toEqual(['items']);
    const urls = index.items.map((item) => item.href);
    const listed = apps.filter((app) => !hidden.includes(app));
    expect(listed.length).toBe(15);
    for (const app of listed) expect(urls.filter((href) => href === app.href)).toHaveLength(1);
    expect(index.items.filter((item) => item.group === 'Publications')).toHaveLength(publications.length);
  });

  it('preserves P0/P1 regression fixes across Clinic, Stain, and Field Console', () => {
    // Clinic P0: loupe inspection clipped with overflow: hidden/clip
    const clinicHomeCss = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/styles/home.css'), 'utf8');
    expect(clinicHomeCss).toMatch(/\.inspection\s*\{[^}]*overflow:\s*hidden/s);

    // Clinic P1: static footer (no client:load Footer hydration crash) + lazy search (no apps prop on Header)
    const clinicLayout = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/layouts/MainLayout.astro'), 'utf8');
    expect(clinicLayout).not.toMatch(/<Footer\s+client:load/);
    expect(clinicLayout).not.toMatch(/<Header[^>]+apps=/);

    // Clinic P1: WCAG Label-in-Name for Open app button
    const clinicAppsJsx = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/components/Apps.jsx'), 'utf8');
    expect(clinicAppsJsx).toContain('aria-label={`Open app: ${app.name}`}');

    // Stain P0: Contact form uses method="post" action="mailto:..." without novalidate and binds submit event
    const stainContactAstro = fs.readFileSync(path.join(SITE_ROOT, 'src/pages/v/stain/contact.astro'), 'utf8');
    expect(stainContactAstro).toContain('method="post"');
    expect(stainContactAstro).toContain('enctype="text/plain"');
    expect(stainContactAstro).not.toContain('novalidate');
    const stainContactJs = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/stain/scripts/contact.js'), 'utf8');
    expect(stainContactJs).toContain("form.addEventListener('submit'");

    // Stain P1: Explicit @layer order + a:not(.button):hover cascade protection + <=64rem CV collapse fix
    const stainCss = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/stain/styles/global.css'), 'utf8');
    expect(stainCss).toContain('@layer reset, base, downstream, portfolio;');
    expect(stainCss).toContain('a:not(.button):hover');
    expect(stainCss).toContain('@media (max-width: 64rem)');

    // Stain P1: pre-paint theme-color sync for dark mode
    const stainLayout = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/stain/layouts/MainLayout.astro'), 'utf8');
    expect(stainLayout).toContain("meta[name=\"theme-color\"]");
    expect(stainLayout).toContain('#080c1d');

    // Review regressions: Clinic skip link above masthead, Header mobile query match, no unused Footer export, key off plate button
    const clinicGlobalCss = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/styles/global.css'), 'utf8');
    const skipZ = Number(clinicGlobalCss.match(/\.skip:focus\s*\{[^}]*z-index:\s*(\d+)/s)?.[1] || 0);
    const mastZ = Number(clinicGlobalCss.match(/\.mast\s*\{[^}]*z-index:\s*(\d+)/s)?.[1] || 0);
    expect(skipZ).toBeGreaterThan(mastZ);

    const consoleHeader = fs.readFileSync(path.join(SITE_ROOT, 'src/components/Header.jsx'), 'utf8');
    expect(consoleHeader).toContain("window.matchMedia('(max-width: 900px)')");

    const clinicHeader = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/components/Header.jsx'), 'utf8');
    expect(clinicHeader).not.toMatch(/export\s+function\s+Footer\b/);

    const clinicHome = fs.readFileSync(path.join(SITE_ROOT, 'src/themes/clinic/components/Home.jsx'), 'utf8');
    expect(clinicHome).not.toMatch(/<button[^>]*\bkey=\{image\}/s);
  });

  it('guards rapid stain toggles so a stale ViewTransition callback never restores an earlier stain', async () => {
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    const prevStorage = globalThis.localStorage;
    const prevCustomEvent = globalThis.CustomEvent;
    const prevInnerW = (globalThis as Record<string, unknown>).innerWidth;
    const prevInnerH = (globalThis as Record<string, unknown>).innerHeight;

    const store = new Map<string, string>();
    const meta = { content: '#f7f6fa', setAttribute(k: string, v: string) { if (k === 'content') this.content = v; } };
    const classes = new Set<string>();
    let pendingUpdate: (() => void) | null = null;
    let resolveReady!: () => void;
    let resolveFinished!: () => void;
    const docEl = {
      dataset: { stain: 'he' },
      classList: {
        add: (c: string) => classes.add(c),
        remove: (c: string) => classes.delete(c),
      },
      animate: () => {},
    };
    const fakeDoc = {
      documentElement: docEl,
      querySelector: () => meta,
      startViewTransition: (cb: () => void) => {
        pendingUpdate = cb;
        return {
          ready: new Promise<void>((r) => { resolveReady = r; }),
          finished: new Promise<void>((r) => { resolveFinished = r; }),
        };
      },
    };
    const fakeWin = {
      matchMedia: () => ({ matches: false }),
      dispatchEvent: () => true,
    };
    const fakeStorage = {
      setItem: (k: string, v: string) => store.set(k, v),
      getItem: (k: string) => store.get(k) ?? null,
    };

    Object.assign(globalThis, {
      document: fakeDoc,
      window: fakeWin,
      localStorage: fakeStorage,
      CustomEvent: class { constructor(public type: string, public detail?: unknown) {} },
      innerWidth: 1000,
      innerHeight: 800,
    });
    try {
      const { setStain, getStain } = await import('../themes/stain/lib/stain.js');
      // Starting from he: request if (pending), request if again, request he, then stale callback runs
      setStain('if');
      setStain('if');
      setStain('he');
      expect(getStain()).toBe('he');
      expect(store.get('stain')).toBe('he');
      pendingUpdate?.();
      resolveReady();
      resolveFinished();
      await Promise.resolve();
      await Promise.resolve();
      expect(getStain()).toBe('he');
      expect(store.get('stain')).toBe('he');
      expect(classes.has('is-restaining')).toBe(false);
    } finally {
      Object.assign(globalThis, {
        document: prevDoc,
        window: prevWin,
        localStorage: prevStorage,
        CustomEvent: prevCustomEvent,
        innerWidth: prevInnerW,
        innerHeight: prevInnerH,
      });
    }
  });

  it('includes et al. abbreviation notes in RIS, EndNote, and BibTeX exports for both themes', () => {
    const truncatedPaper = publications.find((p) => p.authors.includes('et al.'));
    expect(truncatedPaper).toBeDefined();

    const stainBib = toBibTeX(truncatedPaper!);
    const stainRis = toRIS(truncatedPaper!);
    const stainEnw = toEndNote(truncatedPaper!);
    expect(stainBib).toContain('and others');
    expect(stainRis).toMatch(/N1\s+-\s+.*et al\./i);
    expect(stainEnw).toMatch(/%Z .*et al\./i);

    const clinicRis = clinicSerialize([truncatedPaper!], 'RIS');
    const clinicEnw = clinicSerialize([truncatedPaper!], 'EndNote');
    expect(clinicRis).toMatch(/N1\s+-\s+.*et al\./i);
    expect(clinicEnw).toMatch(/%Z .*et al\./i);
    expect(clinicKey(truncatedPaper!)).toMatch(/^[a-z0-9]+$/);
  });

  it('exports preprints as unpublished works, preserves IDs and never adds a fictitious author', () => {
    const paper = publications.find((p) => p.type === 'Preprint')!;
    const bib = toBibTeX(paper), ris = toRIS(paper), enw = toEndNote(paper);
    expect(bib).toMatch(/^@misc\{/); expect(ris).toMatch(/^TY  - UNPB/);
    expect(enw).toMatch(/^%0 Unpublished Work/);
    for (const text of [bib, ris, enw]) {
      expect(text).toContain('2512.01241'); expect(text).toContain('under review');
    }
    expect(bib).not.toMatch(/^\s*(archivePrefix|eprint|url)\s*=/m);
    expect(ris).not.toMatch(/^(DB|AN|UR)  -/m);
    expect(enw).not.toMatch(/^%(M|U) /m);
    const actual = { ...paper, venue: 'Preprint arXiv:1234.56789', url: 'https://arxiv.org/abs/1234.56789' };
    expect(toBibTeX(actual)).toMatch(/eprint\s*= \{1234.56789\}/);
    expect(toRIS(actual)).toContain('AN  - 1234.56789');
    expect(toEndNote(actual)).toContain('%U ' + actual.url);
    for (const p of publications) {
      for (const [format, fn] of [['BibTeX', toBibTeX], ['RIS', toRIS], ['EndNote', toEndNote]] as const) {
        expect(clinicSerialize([p], format).trim()).toBe(fn(p).trim());
        expect(fn(p)).not.toMatch(/^(?:AU  -|%A|\s*author\s*=).*et al\./im);
      }
    }
    const therapy = publications.find(p => p.venue.includes('e15580'))!;
    expect(therapy.url).toBe('https://doi.org/10.1111/dth.15580');
    expect(toRIS(therapy)).toContain('DO  - 10.1111/dth.15580');

    // NOHARM preserves consortium ellipsis without falsely implying 4th authorship,
    // and eLife 2020 preserves the published contiguous author prefix (Pereira 4th, Fathy 5th).
    expect(paper.venue).toContain('Under review (earlier preprint: arXiv:2512.01241)');
    const noharmParsed = parseAuthors(paper.authors);
    expect(noharmParsed.truncated).toBe(true);
    expect(noharmParsed.elidedBeforeSelf).toBe(true);
    expect(noharmParsed.names).not.toContain('…');

    const elife = publications.find(p => p.venue.includes('e59502'))!;
    const elifeParsed = parseAuthors(elife.authors);
    expect(elifeParsed.names).toEqual(['Deutsch D', 'Pacheco D', 'Encarnacion-Rivera L', 'Pereira T', 'Fathy RA']);
    expect(elifeParsed.truncated).toBe(true);
    expect(elifeParsed.elidedBeforeSelf).toBe(false);
  });

  it('verifies every theme has all 8 static pages wired under src/pages/v/<theme>/', () => {
    const expectedFiles = [
      'index.astro',
      'about.astro',
      'apps/index.astro',
      'research.astro',
      'blog.astro',
      'contact.astro',
      'legacy/index.astro',
      '404.astro',
    ];
    for (const theme of WORKER_THEMES) {
      for (const rel of expectedFiles) {
        const full = path.join(SITE_ROOT, 'src/pages/v', theme, rel);
        expect(fs.existsSync(full), `Missing themed page: ${full}`).toBe(true);
      }
    }
  });
});

describe('Cloudflare theme router worker behavior', () => {
  it('assigns random theme on initial visit, persists on nav/soft reload, and re-rolls to a different theme on hard reload', async () => {
    expect(isThemedRoute('/')).toBe(true);
    expect(isThemedRoute('/research/dermoscopy-llm-dashboard')).toBe(false);
    expect(isHardReload(new Request('https://ramiefathy.com/', { headers: { 'Cache-Control': 'no-cache' } }))).toBe(true);
    expect(isHardReload(new Request('https://ramiefathy.com/', { headers: { 'Cache-Control': 'max-age=0' } }))).toBe(false);
    expect(parseThemeCookie('rf_theme=stain')).toBe('stain');

    const fetcher = mockFetcher((req) => new Response(`<html>${new URL(req.url).pathname}</html>`, {
      status: 200,
      headers: { 'Content-Type': 'text/html', ETag: '"123"' },
    }));

    // 1. Fresh visit
    const first = await handleRequest(
      new Request('https://ramiefathy.com/', { headers: { ...navigation, Accept: 'text/html' } }),
      {},
      { fetcher, random: () => 0.4 },
    );
    expect(first.headers.get('X-Site-Theme')).toBe('clinic');
    expect(first.headers.get('Cache-Control')).toBe('private, no-store');
    expect(first.headers.get('Set-Cookie')).toContain('rf_theme=clinic');
    expect(first.headers.get('Set-Cookie')).not.toMatch(/Max-Age|Expires/i);

    // 2. Normal reload keeps active theme
    const soft = await handleRequest(
      new Request('https://ramiefathy.com/about', {
        headers: {
          Accept: 'text/html',
          Cookie: 'rf_theme=clinic',
          'Cache-Control': 'max-age=0',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Dest': 'document',
        },
      }),
      {},
      { fetcher, random: () => 0.9 },
    );
    expect(soft.headers.get('X-Site-Theme')).toBe('clinic');
    expect(soft.headers.get('Set-Cookie')).toBeNull();

    // 3. Hard reload switches to a DIFFERENT theme
    const hard = await handleRequest(
      new Request('https://ramiefathy.com/about', {
        headers: {
          Accept: 'text/html',
          Cookie: 'rf_theme=clinic',
          'Cache-Control': 'no-cache',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Dest': 'document',
        },
      }),
      {},
      { fetcher, random: () => 0.9 },
    );
    const nextTheme = hard.headers.get('X-Site-Theme');
    expect(nextTheme).not.toBe('clinic');
    expect(WORKER_THEMES).toContain(nextTheme);
    expect(hard.headers.get('Set-Cookie')).toContain(`rf_theme=${nextTheme}`);

    // 4. Manual switch via ?theme=
    const manual = await handleRequest(
      new Request('https://ramiefathy.com/research?theme=console', {
        headers: { ...navigation, Accept: 'text/html', Cookie: 'rf_theme=stain' },
      }),
      {},
      { fetcher },
    );
    expect(manual.status).toBe(302);
    expect(manual.headers.get('Location')).toBe('/research');
    expect(manual.headers.get('Set-Cookie')).toContain('rf_theme=console');

    // 5. pickTheme(exclude) never returns excluded theme
    for (const current of WORKER_THEMES) {
      expect(pickTheme(current, () => 0.0)).not.toBe(current);
      expect(pickTheme(current, () => 0.99)).not.toBe(current);
    }
  });
});
