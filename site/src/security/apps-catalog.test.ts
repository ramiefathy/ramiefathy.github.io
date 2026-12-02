import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

type AppEntry = {
  name: string
  slug: string
  description: string
  status: 'active' | 'legacy'
  listed?: boolean
  featured?: boolean
  runtimeStatus?: string
  stack: string[]
  href: string
  preview?: string
}

type LegacySection = {
  title: string
  items: Array<{
    name: string
    year: number
    href: string
    note?: string
  }>
}

const SITE_ROOT = path.resolve(process.cwd())
const REPO_ROOT = path.resolve(SITE_ROOT, '..')
const APPS_PATH = path.join(SITE_ROOT, 'src/data/apps.json')
const LEGACY_PATH = path.join(SITE_ROOT, 'src/data/legacy.json')
const APPS_PAGE_PATH = path.join(SITE_ROOT, 'src/pages/apps/index.astro')
const HOME_PAGE_PATH = path.join(SITE_ROOT, 'src/pages/index.astro')
const HEADERS_PATH = path.join(SITE_ROOT, 'public/_headers')
const PALETTE_PATH = path.join(SITE_ROOT, 'src/components/CommandPalette.jsx')

const loadApps = (): AppEntry[] => JSON.parse(fs.readFileSync(APPS_PATH, 'utf8'))
const loadLegacy = (): { sections: LegacySection[] } => JSON.parse(fs.readFileSync(LEGACY_PATH, 'utf8'))

function parseHeaderBlocks(headers: string): Map<string, string[]> {
  const blocks = new Map<string, string[]>()
  let currentPath: string | null = null
  for (const rawLine of headers.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('#')) {
      if (!trimmed) currentPath = null
      continue
    }
    if (!/^[ \t]/.test(rawLine)) {
      currentPath = trimmed
      if (!blocks.has(currentPath)) blocks.set(currentPath, [])
      continue
    }
    if (currentPath) blocks.get(currentPath)!.push(trimmed)
  }
  return blocks
}

function parseCspDirectives(cspLine: string): Map<string, string[]> {
  const raw = cspLine.replace(/^\s*Content-Security-Policy:\s*/i, '')
  const map = new Map<string, string[]>()
  for (const part of raw.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean)
    if (tokens.length === 0) continue
    map.set(tokens[0].toLowerCase(), tokens.slice(1))
  }
  return map
}

function hasDisallowedConnectSource(cspLine: string): boolean {
  const directives = parseCspDirectives(cspLine)
  const sources = directives.get('connect-src') ?? directives.get('default-src')
  if (!sources || sources.length === 0) return true

  const allowedLocalPlaintext = /^(?:http|ws):\/\/(?:localhost|127\.0\.0\.1)(?::(?:\*|\d+))?$/i
  return sources.some((source) => {
    if (source === '*') return true
    if (/^(?:http|ws):/i.test(source)) {
      return !allowedLocalPlaintext.test(source)
    }
    return false
  })
}

function localRouteResolves(href: string): boolean {
  const clean = href.split(/[?#]/)[0]
  if (clean.startsWith('/apps/mindmaps/')) {
    const topic = clean.replace('/apps/mindmaps/', '').replace(/\/+$/, '')
    return fs.existsSync(path.join(SITE_ROOT, 'src/data/mindmaps', topic, 'manifest.json'))
  }
  const publicCandidate = path.join(SITE_ROOT, 'public', clean.replace(/^\//, ''))
  if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) return true
  if (fs.existsSync(path.join(publicCandidate, 'index.html'))) return true

  const astroDirCandidate = path.join(SITE_ROOT, 'src/pages', clean.replace(/^\//, '').replace(/\/$/, ''))
  if (fs.existsSync(`${astroDirCandidate}.astro`)) return true
  if (fs.existsSync(path.join(astroDirCandidate, 'index.astro'))) return true
  if (fs.existsSync(path.join(astroDirCandidate, 'index.html.ts'))) return true

  return false
}

describe('Apps catalog, legacy links, and header governance', () => {
  it('SITE-01: legacy.json and apps.json contain no dead /legacy/ links and resolve all targets', () => {
    const legacy = loadLegacy()
    const apps = loadApps()

    for (const section of legacy.sections) {
      for (const item of section.items) {
        expect(item.href, `Dead /legacy/ link in legacy.json: ${item.name}`).not.toMatch(/^\/legacy\//)
        expect(item.href.startsWith('https://'), `Legacy item should link via https://: ${item.href}`).toBe(true)
      }
    }

    for (const app of apps) {
      expect(app.href, `Dead /legacy/ link in apps.json: ${app.slug}`).not.toMatch(/^\/legacy\//)
      if (/^https?:\/\//.test(app.href)) {
        expect(app.href.startsWith('https://'), `External app must use https://: ${app.slug}`).toBe(true)
      } else {
        expect(localRouteResolves(app.href), `Unresolvable local href for ${app.slug}: ${app.href}`).toBe(true)
      }
    }
  })

  it('SITE-03: every apps.json slug is explicitly mapped in apps/index.astro CATEGORY_BY_SLUG', () => {
    const apps = loadApps()
    const appsPage = fs.readFileSync(APPS_PAGE_PATH, 'utf8')
    const mapBlock = appsPage.match(/const CATEGORY_BY_SLUG[^=]*=\s*\{([\s\S]*?)\};/)?.[1]
    expect(mapBlock).toBeTruthy()

    const mappedSlugs = new Set([...mapBlock!.matchAll(/'([^']+)'\s*:/g)].map((m) => m[1]))
    const unmapped = apps.map((app) => app.slug).filter((slug) => !mappedSlugs.has(slug))

    expect(unmapped, 'Every apps.json slug must have an explicit CATEGORY_BY_SLUG mapping').toEqual([])
    expect(mapBlock).toMatch(/'diloti':\s*'learning'/)
    expect(mapBlock).toMatch(/'ksa-sovereign-credit-analytics':\s*'reference'/)
    expect(appsPage).not.toContain("'external'")
    expect(appsPage).not.toContain('CATEGORY_LABELS')
  })

  it('SITE-04: homepage featuredApps filters active, listed, and featured apps with clinical/educational slot #01', () => {
    const apps = loadApps()
    const homePage = fs.readFileSync(HOME_PAGE_PATH, 'utf8')

    expect(homePage).toMatch(/app\.status === 'active' && app\.listed !== false && app\.featured === true/)
    expect(homePage).not.toContain("app.slug !== 'dermatology-scribe'")

    const featured = apps.filter((app) => app.status === 'active' && app.listed !== false && app.featured === true)
    expect(featured.length).toBeGreaterThanOrEqual(3)
    expect(featured[0].slug).not.toBe('diloti')
    expect(featured.some((app) => app.listed === false)).toBe(false)
  })

  it('SITE-05 & SITE-13: apps.json stack tags and descriptions reflect verified implementations', () => {
    const apps = loadApps()
    const bySlug = new Map(apps.map((app) => [app.slug, app]))

    expect(bySlug.get('skinscores')?.stack).toEqual(expect.arrayContaining(['React 18', 'MUI', 'Firebase']))
    expect(bySlug.get('skinscores')?.stack).not.toContain('Astro')

    expect(bySlug.get('rheum-derm-medication-dashboard')?.stack).toContain('React 19')
    expect(bySlug.get('rheum-derm-medication-dashboard')?.stack).not.toContain('Vanilla JS')

    expect(bySlug.get('biologic-monitoring')?.stack).toContain('Vanilla JS')
    expect(bySlug.get('biologic-monitoring')?.stack).not.toContain('Astro')

    const dermpathNav = bySlug.get('dermatopathology-navigator')!
    expect(dermpathNav.stack).toEqual(['React 18', 'D3.js', 'Fuse.js'])
    expect(dermpathNav.description).not.toMatch(/AI study assistant|spaced repetition/i)

    const scribe = bySlug.get('dermatology-scribe')!
    expect(scribe.stack).toEqual(expect.arrayContaining(['Web Speech API', 'WebSocket', 'Gemini API']))
    expect(scribe.stack).not.toContain('WebRTC Audio')

    const pdfTools = bySlug.get('pdf-tools')!
    expect(pdfTools.stack).not.toContain('Local OCR (beta)')
    expect(pdfTools.description).not.toMatch(/OCR beta/i)

    expect(bySlug.get('mindmaps')?.description).toContain('16 dermatology topics')
  })

  it('SITE-08: _headers covers /apps/dermatology-scribe/* and drops unused CDNs and wildcard http:/ws:', () => {
    const headers = fs.readFileSync(HEADERS_PATH, 'utf8')
    const blocks = parseHeaderBlocks(headers)

    const globalLines = blocks.get('/*') ?? []
    const globalCspLine = globalLines.find((line) => line.startsWith('Content-Security-Policy:')) ?? ''
    expect(globalCspLine).not.toBe('')
    expect(globalCspLine).not.toContain('unpkg.com')
    expect(globalCspLine).not.toContain('esm.sh')
    expect(globalCspLine).not.toContain('cdn.jsdelivr.net')
    expect(globalCspLine).not.toContain('cdn.tailwindcss.com')

    const scribeLines = blocks.get('/apps/dermatology-scribe/*') ?? []
    const scribeCspLine = scribeLines.find((line) => line.startsWith('Content-Security-Policy:')) ?? ''
    expect(scribeLines).toContain('Permissions-Policy: microphone=(self), camera=(), geolocation=()')
    expect(scribeLines).toContain('! Content-Security-Policy')
    expect(scribeCspLine).toContain('ws://localhost:*')
    expect(scribeCspLine).toContain('http://localhost:*')
    expect(scribeCspLine).toContain('ws://127.0.0.1:*')
    expect(scribeCspLine).toContain('http://127.0.0.1:*')
    expect(hasDisallowedConnectSource(scribeCspLine)).toBe(false)

    // Ensure negative cases are caught (wildcard, host globs, missing connect-src fallback, cross-block leakage)
    for (const bypass of [
      "Content-Security-Policy: connect-src 'self' https: wss: http:;",
      "Content-Security-Policy: connect-src 'self' https: wss: ws:;",
      "Content-Security-Policy: connect-src 'self' http://*;",
      "Content-Security-Policy: connect-src 'self' ws://*:*;",
      'Content-Security-Policy: connect-src *;',
      "Content-Security-Policy: connect-src 'self' http://*.evil.com;",
      "Content-Security-Policy: default-src http: ws:; script-src 'self';",
      "Content-Security-Policy: script-src 'self';"
    ]) {
      expect(hasDisallowedConnectSource(bypass), `Expected bypass to fail: ${bypass}`).toBe(true)
    }
    const synthetic = '/apps/dermatology-scribe/*\n  Permissions-Policy: microphone=(self)\n\n/other/*\n  Content-Security-Policy: connect-src ws://localhost:*\n'
    expect(parseHeaderBlocks(synthetic).get('/apps/dermatology-scribe/*')?.some((l) => l.includes('ws://localhost:*'))).toBe(false)
  })

  it('SITE-10 & SITE-14: /apps search indexes description/slug/category, renders all tags, and CommandPalette includes /legacy', () => {
    const appsPage = fs.readFileSync(APPS_PAGE_PATH, 'utf8')
    expect(appsPage).toContain('data-description=')
    expect(appsPage).toContain('data-slug=')
    expect(appsPage).toContain('card.dataset.description')
    expect(appsPage).toContain('card.dataset.slug')
    expect(appsPage).toContain('card.dataset.category')
    expect(appsPage).toContain('id="apps-empty"')
    expect(appsPage).toContain('aria-live="polite"')
    expect(appsPage).not.toContain('(app.stack || []).slice(0, 3)')

    const palette = fs.readFileSync(PALETTE_PATH, 'utf8')
    expect(palette).toContain("href: '/legacy'")
  })
})
