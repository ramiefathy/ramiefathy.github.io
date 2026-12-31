import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = path.resolve('public/limerick-demo')
const appDir = path.join(root, 'app')
const mediaDir = path.join(root, 'media')
const landingHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const headers = fs.readFileSync('public/_headers', 'utf8')
const MAX_CF_PAGES_BYTES = 25 * 1024 * 1024

describe('Unlisted Limerick interactive demo', () => {
  it('opts out of indexing on the landing page, every app entry page, and _headers', () => {
    const htmlFiles = [
      path.join(root, 'index.html'),
      ...fs
        .readdirSync(appDir)
        .filter((f) => f.endsWith('.html'))
        .map((f) => path.join(appDir, f)),
    ]
    expect(htmlFiles.length).toBeGreaterThanOrEqual(7)
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, 'utf8')
      expect(content, file).toContain('<meta name="robots" content="noindex, nofollow, noarchive">')
      expect(content, file).not.toMatch(/rel=["']canonical/)
    }
    expect(headers).toContain('/limerick-demo/*\n  X-Robots-Tag: noindex, nofollow, noarchive')
  })

  it('ships exact media files referenced by Start Here and stays under the 25 MiB Cloudflare Pages limit', () => {
    const used = [...new Set(landingHtml.match(/media\/[\w.-]+/g) || [])]
      .map((m) => m.slice('media/'.length))
      .sort()
    const onDisk = fs.readdirSync(mediaDir).sort()
    expect(onDisk).toEqual(used)
    expect(used.filter((f) => f.endsWith('.mp4'))).toHaveLength(6)

    for (const dir of [root, mediaDir, appDir]) {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name)
        if (!fs.statSync(full).isFile()) continue
        expect(fs.statSync(full).size, full).toBeLessThan(MAX_CF_PAGES_BYTES)
      }
    }
  })

  it('bundles all 15 synthetic fictional charts and zero absolute /limerick-demo/ links', () => {
    const data = JSON.parse(fs.readFileSync(path.join(appDir, 'cases.json'), 'utf8'))
    expect(data.default).toBe('Demo-01')
    expect(data.roster).toHaveLength(15)
    expect(Object.keys(data.cases)).toContain('Demo-01')
    expect(Object.keys(data.cases)).toContain('TRAIN-01')
    for (const row of data.roster) {
      expect(row.source).toBe('fictional')
      expect(data.cases[row.id]).toBeTruthy()
      expect(data.texts[row.id]).toBeTruthy()
    }
    expect(landingHtml).not.toMatch(/href=["']\/limerick-demo/)
  })
})
