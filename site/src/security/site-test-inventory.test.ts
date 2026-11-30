import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

type Inventory = {
  astroRoutes: string[]
  specialRoutes?: { notFound?: string }
  mindmapTopics?: { sourceDir: string; routePrefix: string }
  legacyHtmlApps: Array<{
    label: string
    route: string
    file: string
    category: string
    requiresDownloads: boolean
  }>
  publicStaticPages?: Array<{
    label: string
    route: string
    file: string
    category: string
  }>
  /**
   * User-facing pages intentionally not linked anywhere on the public site,
   * but still part of the deployed surface and therefore subject to policy checks.
   */
  unlistedStaticPages?: Array<{
    label: string
    route: string
    file: string
    category: string
    requiresDownloads: boolean
  }>
  unlistedAstroRoutes?: Array<{
    label: string
    route: string
    file: string
    sourceFile?: string
    category: string
    requiresDownloads: boolean
  }>
  externalApps?: Array<{
    slug: string
    canonicalUrl: string
    surfacesToCheck: string[]
  }>
  excludedOnPurpose?: string[]
}

function loadInventoryFromDocs(repoRoot: string): Inventory {
  const inventoryPath = path.resolve(repoRoot, 'docs/site-test-inventory.md')
  const markdown = fs.readFileSync(inventoryPath, 'utf8')
  const match = markdown.match(/```json\s*([\s\S]*?)\s*```/m)
  if (!match) {
    throw new Error(`No \`\`\`json code block found in ${inventoryPath}`)
  }
  return JSON.parse(match[1]) as Inventory
}

function assertNoVendorPaths(filePaths: string[]): void {
  const vendorMatches = filePaths.filter((entry) => entry.includes('site/public/apps/vendor/'))
  expect(vendorMatches, 'Inventory must not include vendor test/demo pages').toEqual([])
}

function walkFiles(dir: string): string[] {
  const results: string[] = []
  const stack: string[] = [dir]
  while (stack.length > 0) {
    const current = stack.pop()
    if (!current || !fs.existsSync(current)) continue
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        stack.push(full)
      } else {
        results.push(full)
      }
    }
  }
  return results
}

function normalizeRoute(route: string): string {
  if (route === '/') return '/'
  return route.replace(/\/+$/, '')
}

function pageFileToRoute(relPageFile: string): string {
  // e.g. site/src/pages/index.astro -> /
  //      site/src/pages/apps/index.astro -> /apps
  //      site/src/pages/apps/rheum-derm-medication-dashboard/index.html.ts -> /apps/rheum-derm-medication-dashboard
  let route = relPageFile
    .replace(/^site\/src\/pages/, '')
    .replace(/\.html\.ts$/, '')
    .replace(/\.(astro|ts)$/, '')
  if (route === '/index') return '/'
  route = route.replace(/\/index$/, '')
  return route || '/'
}

function extractExclusionPatterns(excludedOnPurpose: string[] = []): string[] {
  return excludedOnPurpose
    .map((line) => line.split(/\s+\(/)[0].trim())
    .filter((entry) => entry.startsWith('site/public/'))
}

function isExcludedPublicFile(relPath: string, patterns: string[]): boolean {
  for (const pattern of patterns) {
    if (pattern.endsWith('/**')) {
      const prefix = pattern.slice(0, -2) // keep trailing /
      if (relPath.startsWith(prefix)) return true
    } else if (relPath === pattern) {
      return true
    }
  }
  return false
}

const REMOVED_DERMPATH_DEV_FILES = [
  'site/public/apps/dermatopathology-modern/deduplication-visualization.html',
  'site/public/apps/dermatopathology-modern/test-fixes.html'
]

describe('Site/app canonical inventory (docs/site-test-inventory.md)', () => {
  it('is parseable and has the required top-level keys', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)

    expect(Array.isArray(inventory.astroRoutes)).toBe(true)
    expect(inventory.astroRoutes.length).toBeGreaterThan(0)

    expect(Array.isArray(inventory.legacyHtmlApps)).toBe(true)
    expect(inventory.legacyHtmlApps.length).toBeGreaterThan(0)
  })

  it('lists only shipped legacy HTML pages and excludes vendor pages', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)

    const files = inventory.legacyHtmlApps.map((entry) => entry.file)
    assertNoVendorPaths(files)

    for (const entry of inventory.legacyHtmlApps) {
      expect(entry.label.trim().length, 'legacyHtmlApps entries must have a label').toBeGreaterThan(0)
      expect(entry.route.startsWith('/apps/'), `legacyHtmlApps route must start with /apps/: ${entry.route}`).toBe(true)
      expect(entry.file.startsWith('site/public/apps/'), `legacyHtmlApps file must be under site/public/apps/: ${entry.file}`).toBe(true)

      const abs = path.resolve(repoRoot, entry.file)
      expect(fs.existsSync(abs), `Missing legacyHtmlApps file on disk: ${entry.file}`).toBe(true)
    }
  })

  it('lists only shipped unlisted user-facing pages under site/public/', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)

    const pages = inventory.unlistedStaticPages ?? []
    for (const entry of pages) {
      expect(entry.label.trim().length, 'unlistedStaticPages entries must have a label').toBeGreaterThan(0)
      expect(entry.route.startsWith('/'), `unlistedStaticPages route must start with /: ${entry.route}`).toBe(true)
      expect(entry.file.startsWith('site/public/'), `unlistedStaticPages file must be under site/public/: ${entry.file}`).toBe(true)

      const abs = path.resolve(repoRoot, entry.file)
      expect(fs.existsSync(abs), `Missing unlistedStaticPages file on disk: ${entry.file}`).toBe(true)
    }
  })

  it('covers all Astro routes and unlisted Astro routes bidirectionally', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)

    const declaredRoutes = new Set<string>([
      ...inventory.astroRoutes.map(normalizeRoute),
      ...(inventory.unlistedAstroRoutes ?? []).map((entry) => normalizeRoute(entry.route)),
      ...(inventory.specialRoutes?.notFound ? [normalizeRoute(inventory.specialRoutes.notFound)] : [])
    ])

    for (const entry of inventory.unlistedAstroRoutes ?? []) {
      expect(fs.existsSync(path.resolve(repoRoot, entry.file)), `Missing unlistedAstroRoutes file: ${entry.file}`).toBe(true)
      if (entry.sourceFile) {
        expect(fs.existsSync(path.resolve(repoRoot, entry.sourceFile)), `Missing sourceFile: ${entry.sourceFile}`).toBe(true)
      }
    }

    const pagesDir = path.resolve(repoRoot, 'site/src/pages')
    const pageFiles = walkFiles(pagesDir)
      .filter((abs) => /\.(astro|ts)$/.test(abs))
      .map((abs) => path.relative(repoRoot, abs).split(path.sep).join('/'))

    const unmappedPages: string[] = []
    for (const relFile of pageFiles) {
      // Dynamic catch-all asset proxy under an already inventoried unlisted Astro route
      if (/\[[^\]]+\]\.ts$/.test(relFile)) {
        const parentRoute = normalizeRoute(pageFileToRoute(path.posix.dirname(relFile) + '/index.astro'))
        if (declaredRoutes.has(parentRoute)) continue
      }
      // Dynamic mindmap route covered by mindmapTopics
      if (relFile === 'site/src/pages/apps/mindmaps/[topic].astro' && inventory.mindmapTopics) {
        continue
      }
      const route = normalizeRoute(pageFileToRoute(relFile))
      if (!declaredRoutes.has(route)) {
        unmappedPages.push(`${relFile} (${route})`)
      }
    }

    expect(unmappedPages, `Uninventoried Astro routes under site/src/pages/`).toEqual([])
  })

  it('covers all active apps.json entries and validates externalApps canonical URLs', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)
    const apps = JSON.parse(fs.readFileSync(path.resolve(repoRoot, 'site/src/data/apps.json'), 'utf8')) as Array<{
      slug: string
      status: string
      href: string
    }>

    const externalBySlug = new Map((inventory.externalApps ?? []).map((entry) => [entry.slug, entry]))
    const knownInternalRoutes = new Set<string>([
      ...inventory.astroRoutes.map(normalizeRoute),
      ...inventory.legacyHtmlApps.map((entry) => normalizeRoute(entry.route)),
      ...(inventory.unlistedStaticPages ?? []).map((entry) => normalizeRoute(entry.route)),
      ...(inventory.unlistedAstroRoutes ?? []).map((entry) => normalizeRoute(entry.route))
    ])

    for (const ext of inventory.externalApps ?? []) {
      const catalogEntry = apps.find((app) => app.slug === ext.slug)
      expect(catalogEntry, `externalApps slug missing from apps.json: ${ext.slug}`).toBeDefined()
      expect(catalogEntry?.href, `externalApps canonicalUrl mismatch for ${ext.slug}`).toBe(ext.canonicalUrl)
      for (const surface of ext.surfacesToCheck) {
        expect(fs.existsSync(path.resolve(repoRoot, surface)), `Missing surfaceToCheck: ${surface}`).toBe(true)
      }
    }

    const uncoveredActiveApps: string[] = []
    for (const app of apps) {
      if (app.status !== 'active') continue
      if (/^https?:\/\//.test(app.href)) {
        if (!externalBySlug.has(app.slug)) {
          uncoveredActiveApps.push(`${app.slug} (external ${app.href} missing from externalApps)`)
        }
        continue
      }
      if (app.href.startsWith('/apps/mindmaps/') && inventory.mindmapTopics) continue
      const normalizedHref = normalizeRoute(app.href.split('?')[0])
      const withIndexHtml = normalizedHref.endsWith('.html') ? normalizedHref : `${normalizedHref}/index.html`
      if (!knownInternalRoutes.has(normalizedHref) && !knownInternalRoutes.has(withIndexHtml)) {
        uncoveredActiveApps.push(`${app.slug} (${app.href})`)
      }
    }

    expect(uncoveredActiveApps, 'Active apps.json entries missing from docs/site-test-inventory.md').toEqual([])
  })

  it('accounts for every HTML file under site/public/ via inventory or explicit exclusions', () => {
    const repoRoot = path.resolve(process.cwd(), '..')
    const inventory = loadInventoryFromDocs(repoRoot)

    const inventoriedFiles = new Set<string>([
      ...inventory.legacyHtmlApps.map((entry) => entry.file),
      ...(inventory.publicStaticPages ?? []).map((entry) => entry.file),
      ...(inventory.unlistedStaticPages ?? []).map((entry) => entry.file)
    ])
    const exclusionPatterns = extractExclusionPatterns(inventory.excludedOnPurpose)

    const publicDir = path.resolve(repoRoot, 'site/public')
    const htmlFiles = walkFiles(publicDir)
      .filter((abs) => /\.html?$/i.test(abs))
      .map((abs) => path.relative(repoRoot, abs).split(path.sep).join('/'))

    for (const relFile of REMOVED_DERMPATH_DEV_FILES) {
      expect(fs.existsSync(path.resolve(repoRoot, relFile)), `Non-production file must stay deleted: ${relFile}`).toBe(false)
    }

    const uninventoried: string[] = []
    for (const relFile of htmlFiles) {
      if (inventoriedFiles.has(relFile)) continue
      if (isExcludedPublicFile(relFile, exclusionPatterns)) continue
      uninventoried.push(relFile)
    }

    expect(
      uninventoried,
      'Every HTML file under site/public/ must be listed in docs/site-test-inventory.md or excludedOnPurpose'
    ).toEqual([])
  }, 30_000)
})
