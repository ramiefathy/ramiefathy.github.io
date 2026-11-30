import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as PDFLib from 'pdf-lib'
import { describe, expect, it } from 'vitest'

import {
  formatLocalIsoDate,
  formatWinAnsiWarning,
  sanitizeWinAnsiWithReport,
  toWinAnsiSafeText
} from '../../public/apps/shared/pdf-studio/tools/common.js'
import { deepScrubPdfMetadata } from '../../public/apps/shared/pdf-studio/tools/metadata.js'
import { formatBates, resolvePosition, resolveRotatedDrawCoords } from '../../public/apps/shared/pdf-studio/tools/stamp.js'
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
  it('preserves U+00B5 micro sign, newlines, tabs with real Helvetica font, and formats local dates', async () => {
    const doc = await PDFLib.PDFDocument.create()
    const helvetica = await doc.embedFont(PDFLib.StandardFonts.Helvetica)

    const multiline = sanitizeWinAnsiWithReport('First\tline\n\nSecond — 7.5 \u00B5g/mL & 5 \u03BCm', helvetica)
    expect(multiline.text).toBe('First line\n\nSecond - 7.5 \u00B5g/mL & 5 \u00B5m')
    expect(multiline.replacedCount).toBe(0)
    expect(multiline.text.split('\n\n')).toEqual(['First line', 'Second - 7.5 \u00B5g/mL & 5 \u00B5m'])

    const warned = sanitizeWinAnsiWithReport('Derm — “Note” ≤ 5 μm α/β 🧪', helvetica)
    expect(warned.text).toBe('Derm - "Note" <= 5 \u00B5m ?/? ?')
    expect(warned.replacedCount).toBe(3)
    expect(toWinAnsiSafeText('7.5 µg/mL', helvetica)).toBe('7.5 µg/mL')
    expect(formatWinAnsiWarning(warned.replacedCount)).toContain('3 unsupported character(s)')
    expect(sanitizeText('Line — 1\nLine α')).toBe('Line - 1\nLine ?')

    // Local date formatting uses local calendar date fields (not UTC slice)
    const sample = new Date(2026, 10, 30, 23, 30, 0)
    expect(formatLocalIsoDate(sample)).toBe('2026-11-30')
  })

  it('distinguishes footer from bottom-left, clamps negative Bates, and transforms rotated stamp coords', () => {
    const bottomLeft = resolvePosition(612, 792, 100, 72, 'bottom-left')
    const footer = resolvePosition(612, 792, 100, 72, 'footer')
    expect(bottomLeft).toEqual({ x: 72, y: 72 })
    expect(footer.y).toBeLessThan(bottomLeft.y)
    expect(formatBates('RF-', 100, 2)).toBe('RF-000102')
    expect(formatBates('RF-', -5, 0)).toBe('RF-000000')

    const mockPage = (width: number, height: number, angle: number) => ({
      getSize: () => ({ width, height }),
      getRotation: () => ({ angle })
    })
    expect(resolveRotatedDrawCoords(mockPage(612, 792, 0), 72, 40)).toEqual({
      x: 72,
      y: 40,
      rotate: { type: 'degrees', angle: 0 }
    })
    expect(resolveRotatedDrawCoords(mockPage(612, 792, 90), 72, 40)).toEqual({
      x: 572,
      y: 72,
      rotate: { type: 'degrees', angle: 90 }
    })
    expect(resolveRotatedDrawCoords(mockPage(612, 792, 180), 72, 40)).toEqual({
      x: 540,
      y: 752,
      rotate: { type: 'degrees', angle: 180 }
    })
    expect(resolveRotatedDrawCoords(mockPage(612, 792, 270), 72, 40)).toEqual({
      x: 40,
      y: 720,
      rotate: { type: 'degrees', angle: 270 }
    })
  })

  it('prunes orphaned Info/XMP objects, page Metadata/PieceInfo, custom Info keys, and trailer ID', async () => {
    ;(globalThis as { PDFLib?: typeof PDFLib }).PDFLib = PDFLib
    const doc = await PDFLib.PDFDocument.create()
    const page = doc.addPage([612, 792])
    doc.setTitle('Sensitive Title')
    doc.setProducer('OldProducer')
    const infoDict = doc.context.lookupMaybe(doc.context.trailerInfo.Info, PDFLib.PDFDict)
    infoDict?.set(PDFLib.PDFName.of('CustomPHI'), doc.context.obj('MRN-99999'))
    doc.catalog.set(PDFLib.PDFName.of('Metadata'), doc.context.register(doc.context.stream('CATALOG-XMP-PHI')))
    page.node.set(PDFLib.PDFName.of('Metadata'), doc.context.register(doc.context.stream('PAGE-XMP-PHI')))
    page.node.set(PDFLib.PDFName.of('PieceInfo'), doc.context.obj({ App: doc.context.obj({ Private: 'SECRET-PIECE' }) }))
    doc.context.trailerInfo.ID = doc.context.obj(['1234', '5678'])
    doc.context.register(doc.context.obj({ Author: 'PHI-PATIENT-JANE-DOE', Title: 'MRN 123456' }))
    doc.context.register(doc.context.stream('<x:xmpmeta>ORPHAN-XMP-PHI</x:xmpmeta>'))

    const savedWithOrphans = await doc.save({ useObjectStreams: false })
    const beforeLatin1 = Buffer.from(savedWithOrphans).toString('latin1')
    expect(beforeLatin1).toContain('ORPHAN-XMP-PHI')
    expect(beforeLatin1).toContain('PHI-PATIENT-JANE-DOE')
    expect(beforeLatin1).toContain('CATALOG-XMP-PHI')

    const loaded = await PDFLib.PDFDocument.load(savedWithOrphans, { ignoreEncryption: true, updateMetadata: false })
    const { removedOrphans } = deepScrubPdfMetadata(loaded, { clearFields: true, clearDates: true })
    expect(removedOrphans).toBeGreaterThanOrEqual(4)

    const scrubbedUncompressed = await loaded.save({ useObjectStreams: false })
    const latin1 = Buffer.from(scrubbedUncompressed).toString('latin1')
    for (const secret of ['PHI-PATIENT-JANE-DOE', 'ORPHAN-XMP-PHI', 'PAGE-XMP-PHI', 'CATALOG-XMP-PHI', 'SECRET-PIECE', 'MRN-99999', 'OldProducer']) {
      expect(latin1).not.toContain(secret)
    }
    const reloaded = await PDFLib.PDFDocument.load(scrubbedUncompressed, { ignoreEncryption: true, updateMetadata: false })
    expect(reloaded.context.trailerInfo.ID).toBeUndefined()
    expect(reloaded.getPage(0).node.has(PDFLib.PDFName.of('Metadata'))).toBe(false)
    expect(reloaded.getPage(0).node.has(PDFLib.PDFName.of('PieceInfo'))).toBe(false)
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
