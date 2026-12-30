import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = path.resolve('public/portfolio')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')

describe('Unlisted portfolio', () => {
  it('opts out of indexing in the document and headers', () => {
    expect(html).toContain('<meta name="robots" content="noindex, nofollow, noarchive">')
    expect(html).not.toMatch(/rel=["']canonical/)
    expect(fs.readFileSync('public/_headers', 'utf8')).toContain(
      '/portfolio/*\n  X-Robots-Tag: noindex, nofollow, noarchive'
    )
  })

  it('ships exactly the media files the page uses', () => {
    const used = [...new Set(html.match(/media\/[\w.-]+/g))].map((file) => file.slice('media/'.length))
    expect(fs.readdirSync(path.join(root, 'media')).sort()).toEqual(used.sort())
  })
})
