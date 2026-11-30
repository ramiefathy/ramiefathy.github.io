import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { toWinAnsiSafeText } from '../../public/apps/shared/pdf-studio/tools/common.js'
import { formatBates, resolvePosition } from '../../public/apps/shared/pdf-studio/tools/stamp.js'
import { getPlacement } from '../../public/apps/shared/pdf-studio/tools/image.js'
import { formatParagraphs, sanitizeText } from '../../public/apps/shared/pdf-studio/tools/textextract.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicAppsRoot = resolve(__dirname, '../../public/apps')

describe('PDF Studio retirement of no-op OCR stub (PDFS-01)', () => {
  it('removes vendor/tesseract stub and tools/ocr.js from PDF Studio registry', () => {
    expect(existsSync(resolve(publicAppsRoot, 'vendor/tesseract/tesseract.min.js'))).toBe(false)
    expect(existsSync(resolve(publicAppsRoot, 'shared/pdf-studio/tools/ocr.js'))).toBe(false)

    const mainJs = readFileSync(resolve(publicAppsRoot, 'shared/pdf-studio/main.js'), 'utf8')
    expect(mainJs).not.toContain('ocrTool')
    expect(mainJs).not.toContain('./tools/ocr.js')
  })
})

describe('PDF Studio WinAnsi safety and layout helpers (PDFS-04)', () => {
  it('transliterates common Unicode punctuation and strips non-WinAnsi glyphs', () => {
    const result = toWinAnsiSafeText('Derm — “Note” ≤ 5 μm α/β 🧪')
    expect(result).toBe('Derm - "Note" <= 5 um ?/? ?')
    expect(sanitizeText('Line — 1\nLine α')).toBe('Line - 1\nLine ?')
  })

  it('distinguishes footer from bottom-left preset and formats Bates serials', () => {
    const bottomLeft = resolvePosition(612, 792, 100, 72, 'bottom-left')
    const footer = resolvePosition(612, 792, 100, 72, 'footer')
    expect(bottomLeft).toEqual({ x: 72, y: 72 })
    expect(footer.y).toBeLessThan(bottomLeft.y)
    expect(formatBates('RF-', 100, 2)).toBe('RF-000102')
  })

  it('computes centered fit and fill placements for images', () => {
    const fit = getPlacement(612, 792, 1000, 500, 'fit', 24)
    expect(fit.drawWidth).toBeCloseTo(564)
    expect(fit.drawHeight).toBeCloseTo(282)
    expect(fit.x).toBeCloseTo(24)

    const fill = getPlacement(612, 792, 1000, 500, 'fill', 24)
    expect(fill.drawHeight).toBeCloseTo(744)
    expect(fill.drawWidth).toBeGreaterThan(564)
  })

  it('orders text items into paragraphs by Y/X coordinates', () => {
    const text = formatParagraphs([
      { str: 'Second paragraph', height: 10, transform: [1, 0, 0, 1, 50, 660] },
      { str: 'First', height: 10, transform: [1, 0, 0, 1, 50, 700] },
      { str: 'line', height: 10, transform: [1, 0, 0, 1, 90, 700] }
    ])
    expect(text).toBe('First line\n\nSecond paragraph')
  })
})
