import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

type UnlistedStaticPage = {
  label: string
  route: string
  file: string
}

type UnlistedAstroRoute = {
  label: string
  route: string
  file: string
  sourceFile?: string
  allowedLinkFiles?: string[]
}

function walkFiles(rootDir: string): string[] {
  const results: string[] = []
  const stack: string[] = [rootDir]

  while (stack.length > 0) {
    const current = stack.pop()
    if (!current) continue

    const entries = fs.readdirSync(current, { withFileTypes: true })
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        stack.push(full)
        continue
      }
      results.push(full)
    }
  }

  return results
}

function loadUnlistedSurfaces(repoRoot: string): {
  unlistedStaticPages: UnlistedStaticPage[]
  unlistedAstroRoutes: UnlistedAstroRoute[]
} {
  const inventoryPath = path.resolve(repoRoot, 'docs/site-test-inventory.md')
  const markdown = fs.readFileSync(inventoryPath, 'utf-8')
  const match = markdown.match(/```json\s*([\s\S]*?)\s*```/m)
  if (!match) {
    throw new Error(`No inventory JSON block found in ${inventoryPath}`)
  }

  const inventory = JSON.parse(match[1]) as {
    unlistedStaticPages?: UnlistedStaticPage[]
    unlistedAstroRoutes?: UnlistedAstroRoute[]
  }
  return {
    unlistedStaticPages: inventory.unlistedStaticPages ?? [],
    unlistedAstroRoutes: inventory.unlistedAstroRoutes ?? []
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeRoute(route: string): string {
  return route.replace(/\/+$/, '').replace(/^\//, '')
}

function hasHeaderNoindexRule(headers: string, route: string): boolean {
  const normalized = normalizeRoute(route)
  const segments = normalized.split('/')
  // Match either exact path wildcard (e.g. `tasks/*`), bare path (`tasks`), or parent directory wildcard (`research/chart-biopsy-pipeline-51616c580f/*`).
  const candidates = [normalized]
  if (segments.length > 1 && /\.html?$/i.test(segments[segments.length - 1])) {
    candidates.push(segments.slice(0, -1).join('/'))
  }
  return candidates.some((candidate) => {
    const escaped = escapeRegExp(candidate)
    const wildcardRe = new RegExp(`^/${escaped}/\\*\\s*\\n(?:\\s+[^\\n]+\\n)*?\\s+X-Robots-Tag:\\s*noindex,\\s*nofollow`, 'm')
    const exactRe = new RegExp(`^/${escaped}\\s*\\n(?:\\s+[^\\n]+\\n)*?\\s+X-Robots-Tag:\\s*noindex,\\s*nofollow`, 'm')
    return wildcardRe.test(headers) || exactRe.test(headers)
  })
}

describe('Unlisted surfaces remain unlinked', () => {
  it('does not link to unlisted pages anywhere in shipped site content', () => {
    const SITE_ROOT = path.resolve(process.cwd()) // .../repo/site
    const REPO_ROOT = path.resolve(SITE_ROOT, '..')
    const { unlistedStaticPages, unlistedAstroRoutes } = loadUnlistedSurfaces(REPO_ROOT)
    const unlistedPages = [...unlistedStaticPages, ...unlistedAstroRoutes]

    // Scan both authored content and public assets.
    const scanRoots = [
      path.join(SITE_ROOT, 'src'),
      path.join(SITE_ROOT, 'public')
    ]

    const offenders: string[] = []

    // Anything that contains an actual link/navigation surface to an unlisted route should fail.
    // We intentionally allow each unlisted page itself to mention its own route.
    const allowedFiles = new Set<string>(
      unlistedPages.flatMap((entry) => [
        path.resolve(REPO_ROOT, entry.file),
        ...('allowedLinkFiles' in entry ? (entry.allowedLinkFiles ?? []).map((file) => path.resolve(REPO_ROOT, file)) : [])
      ])
    )

    // We treat "unlinked" as: no navigational anchors/buttons/forms pointing to unlisted routes.
    // Redirect stubs (meta refresh / window.location.replace) are allowed so old entry points can forward.
    const linkPatterns: RegExp[] = unlistedPages.flatMap((entry) => {
      const route = escapeRegExp(normalizeRoute(entry.route))
      return [
        new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*["']/?${route}(?:[/#?]|["'])`, 'i'),
        new RegExp(`<form\\b[^>]*\\baction\\s*=\\s*["']/?${route}(?:[/#?]|["'])`, 'i'),
        new RegExp(`\\bto\\s*:\\s*["']/?${route}(?:[/#?]|["'])`, 'i')
      ]
    })

    for (const root of scanRoots) {
      for (const file of walkFiles(root)) {
        if (allowedFiles.has(path.resolve(file))) continue

        const ext = path.extname(file).toLowerCase()
        // Only scan text-like files to avoid false positives in binaries.
        if (!['.html', '.htm', '.js', '.ts', '.tsx', '.jsx', '.css', '.md', '.astro', '.json'].includes(ext)) continue

        const content = fs.readFileSync(file, 'utf-8')
        if (linkPatterns.some((re) => re.test(content))) {
          offenders.push(path.relative(REPO_ROOT, file))
        }
      }
    }

    expect(
      offenders,
      `Found links to unlisted pages (must be unlinked):\n${offenders.join('\n')}`
    ).toEqual([])
  }, 30_000)

  it('requires unlisted Astro routes to opt out of indexing and canonical URLs', () => {
    const SITE_ROOT = path.resolve(process.cwd()) // .../repo/site
    const REPO_ROOT = path.resolve(SITE_ROOT, '..')
    const { unlistedAstroRoutes } = loadUnlistedSurfaces(REPO_ROOT)
    const headersPath = path.resolve(SITE_ROOT, 'public/_headers')
    const headers = fs.readFileSync(headersPath, 'utf-8')

    const offenders = unlistedAstroRoutes.flatMap((entry) => {
      const filePath = path.resolve(REPO_ROOT, entry.file)
      const content = fs.readFileSync(filePath, 'utf-8')
      const failures: string[] = []

      if (entry.file.endsWith('.astro')) {
        if (!/noindex\s*=\s*{true}/.test(content)) {
          failures.push(`${entry.file}: missing noindex={true}`)
        }
        if (!/canonical\s*=\s*{null}/.test(content)) {
          failures.push(`${entry.file}: missing canonical={null}`)
        }
      } else {
        if (!/['"]X-Robots-Tag['"]\s*:\s*['"][^'"]*noindex[^'"]*nofollow/i.test(content)) {
          failures.push(`${entry.file}: missing X-Robots-Tag noindex/nofollow header`)
        }
        if (entry.sourceFile) {
          const sourceHtml = fs.readFileSync(path.resolve(REPO_ROOT, entry.sourceFile), 'utf-8')
          if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex[^"']*nofollow/i.test(sourceHtml)) {
            failures.push(`${entry.sourceFile}: missing <meta name="robots" content="noindex, nofollow...">`)
          }
        }
      }

      if (!hasHeaderNoindexRule(headers, entry.route)) {
        failures.push(`${entry.file}: missing X-Robots-Tag noindex/nofollow header for ${entry.route}*`)
      }

      return failures
    })

    expect(offenders, `Unlisted Astro route policy failures:\n${offenders.join('\n')}`).toEqual([])
  })

  it('requires every unlisted static page to declare noindex in HTML and _headers (SITE-09)', () => {
    const SITE_ROOT = path.resolve(process.cwd())
    const REPO_ROOT = path.resolve(SITE_ROOT, '..')
    const { unlistedStaticPages } = loadUnlistedSurfaces(REPO_ROOT)
    const headers = fs.readFileSync(path.resolve(SITE_ROOT, 'public/_headers'), 'utf-8')

    const flaggedSite09 = new Set([
      '/tasks',
      '/study/mcq-benchmark-dashboard/',
      '/mcq-eval/',
      '/research/field-notes-7c9f2e4a/'
    ])

    const offenders: string[] = []
    for (const entry of unlistedStaticPages) {
      const html = fs.readFileSync(path.resolve(REPO_ROOT, entry.file), 'utf-8')
      const hasMeta = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex\s*,\s*nofollow/i.test(html)
      if (!hasMeta) {
        offenders.push(`${entry.file}: missing <meta name="robots" content="noindex, nofollow...">`)
      }
      if (flaggedSite09.has(entry.route) && !html.includes('name="robots" content="noindex, nofollow, noarchive"')) {
        offenders.push(`${entry.file}: must explicitly declare content="noindex, nofollow, noarchive"`)
      }
      if (!hasHeaderNoindexRule(headers, entry.route)) {
        offenders.push(`${entry.route}: missing X-Robots-Tag noindex, nofollow rule in site/public/_headers`)
      }
    }

    expect(offenders, `Unlisted static page indexing policy failures:\n${offenders.join('\n')}`).toEqual([])
  })

  it('keeps the research field notes noindex and unlinked', () => {
    const SITE_ROOT = path.resolve(process.cwd())
    const REPO_ROOT = path.resolve(SITE_ROOT, '..')
    const route = '/research/field-notes-7c9f2e4a/'
    const page = path.resolve(SITE_ROOT, 'public/research/field-notes-7c9f2e4a/index.html')
    const inventory = path.resolve(REPO_ROOT, 'docs/site-test-inventory.md')
    const html = fs.readFileSync(page, 'utf-8')

    expect(html).toContain('name="robots" content="noindex, nofollow, noarchive"')

    const offenders: string[] = []
    const allowedFiles = new Set([page, inventory])
    const routePattern = /(?:href|action)\s*=\s*["'][^"']*\/research\/field-notes-7c9f2e4a\//i
    for (const root of [path.join(SITE_ROOT, 'src'), path.join(SITE_ROOT, 'public')]) {
      for (const file of walkFiles(root)) {
        if (allowedFiles.has(path.resolve(file))) continue
        const ext = path.extname(file).toLowerCase()
        if (!['.html', '.htm', '.js', '.ts', '.tsx', '.jsx', '.md', '.astro', '.json'].includes(ext)) continue
        if (routePattern.test(fs.readFileSync(file, 'utf-8'))) {
          offenders.push(path.relative(REPO_ROOT, file))
        }
      }
    }

    expect(offenders, `Found links to ${route} (must be unlinked):\n${offenders.join('\n')}`).toEqual([])
  })
})
