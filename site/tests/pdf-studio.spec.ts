import { expect, test, type Page } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { PDFDict, PDFDocument, PDFName, StandardFonts, degrees, rgb } from 'pdf-lib'
import { captureDownload } from './helpers/downloads.js'

const DESKTOP_VIEWPORT = { width: 1280, height: 900 }

const CONTROL_KEY = process.platform === 'darwin' ? 'Meta' : 'Control'

type RuntimeWatch = {
  assertClean: () => void
}

function escapeForRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function watchRuntime(page: Page): RuntimeWatch {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  const requestFailures: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error') {
      const text = message.text()
      if (!/Failed to initialize PDF Studio/i.test(text)) {
        consoleErrors.push(text)
      }
    }
  })
  page.on('pageerror', (error) => {
    pageErrors.push(error.message)
  })
  page.on('requestfailed', (request) => {
    const url = request.url()
    if (url.startsWith('http://127.0.0.1:4321/')) {
      requestFailures.push(`${request.method()} ${url} :: ${request.failure()?.errorText || 'unknown'}`)
    }
  })

  return {
    assertClean() {
      expect(consoleErrors).toEqual([])
      expect(pageErrors).toEqual([])
      expect(requestFailures).toEqual([])
    }
  }
}

async function makePdfFixture(name: string, pageCount: number, options?: { title?: string; author?: string }) {
  const document = await PDFDocument.create()
  const headingFont = await document.embedFont(StandardFonts.HelveticaBold)
  const bodyFont = await document.embedFont(StandardFonts.Helvetica)

  for (let index = 0; index < pageCount; index += 1) {
    const page = document.addPage([612, 792])
    page.drawText(`Fixture ${name} — Page ${index + 1}`, {
      x: 72,
      y: 720,
      size: 24,
      font: headingFont,
      color: rgb(0.1, 0.2, 0.35)
    })
    page.drawText(`Body text for OCR and extraction checks on page ${index + 1}.`, {
      x: 72,
      y: 682,
      size: 12,
      font: bodyFont,
      color: rgb(0.18, 0.23, 0.31)
    })
  }

  if (options?.title) document.setTitle(options.title)
  if (options?.author) document.setAuthor(options.author)
  document.setSubject('PDF Studio e2e fixture')
  document.setKeywords(['pdf-studio', 'playwright', 'fixture'])

  return {
    name,
    mimeType: 'application/pdf',
    buffer: Buffer.from(await document.save())
  }
}

const PNG_FIXTURE_A = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg=='
const PNG_FIXTURE_B = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP8z/D/PwAHggJ/l8nXWQAAAABJRU5ErkJggg=='

function makePngFixture(name: string, base64: string) {
  return {
    name,
    mimeType: 'image/png',
    buffer: Buffer.from(base64, 'base64')
  }
}

async function attachPdfToFirstInput(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
  const input = page.locator('.cl-file-input input[type="file"]').first()
  await expect(input).toHaveCount(1)
  await input.setInputFiles(file)
}

async function attachFilesToInput(
  page: Page,
  selector: string,
  files: Array<{ name: string; mimeType: string; buffer: Buffer }>
) {
  const input = page.locator(selector)
  await expect(input).toHaveCount(1)
  await input.setInputFiles(files.length === 1 ? files[0] : files)
  await input.dispatchEvent('change')
}

async function writeFixtureToTempPath(file: { name: string; buffer: Buffer }): Promise<string> {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const targetPath = path.join(tmpdir(), `pdf-studio-${stamp}-${file.name}`)
  await writeFile(targetPath, file.buffer)
  return targetPath
}

test.describe('PDF Studio professional suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)
  })

  test('organizer supports reorder, rotate/delete, export, and keyboard controls', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('organizer-fixture.pdf', 4)

    await page.goto('/apps/pdf-studio.html?tool=organizer', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, fixture)
    await expect(page.locator('#organizer-file-status')).toContainText('organizer-fixture.pdf')

    const tiles = page.locator('.pdf-thumb-tile')
    await expect(tiles).toHaveCount(4)
    await tiles.nth(0).dragTo(tiles.nth(2))

    await tiles.nth(1).click()
    await page.keyboard.down(CONTROL_KEY)
    await tiles.nth(2).click()
    await page.keyboard.up(CONTROL_KEY)

    await page.click('button[data-action="rotate-right"]')
    await page.click('button[data-action="delete-toggle"]')
    await expect(page.locator('.legacy-workflow__section:has-text("Preflight")')).toContainText('Pages: 4.')
    await expect(page.locator('.pdf-thumb-chip[data-tone="danger"]')).toHaveCount(2)

    await page.click('button:has-text("Save Updated PDF")')
    await expect(page.locator('.pdf-output-list')).toContainText('_organized.pdf')

    const download = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /_organized\.pdf$/i, minBytes: 1024 }
    )
    const bytes = await readFile(download.path)
    expect(bytes.subarray(0, 4).toString('utf8')).toBe('%PDF')

    await tiles.first().click()
    const expectedNextPage = await tiles.nth(1).getAttribute('data-page')
    expect(expectedNextPage).toBeTruthy()
    await page.keyboard.press('ArrowRight')
    const selectedAfterArrow = page.locator('.pdf-thumb-tile.is-selected')
    await expect(selectedAfterArrow).toHaveCount(1)
    expect(await selectedAfterArrow.getAttribute('data-page')).toBe(expectedNextPage)
    await page.keyboard.press('r')
    await expect(page.locator('.pdf-thumb-tile.is-selected .pdf-thumb-chip[data-tone="info"]')).toContainText('Rotated')
    await page.keyboard.press('Escape')
    await expect(page.locator('.pdf-thumb-tile.is-selected')).toHaveCount(0)

    runtime.assertClean()
  })

  test('extract tool validates ranges and supports single + split outputs', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('extract-fixture.pdf', 5)

    await page.goto('/apps/pdf-studio.html?tool=extract', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, fixture)
    await expect(page.locator('#extract-file-status')).toContainText('(5 pages)')

    await page.fill('#extract-range-input', '1-2, 4')
    await page.click('button:has-text("Apply range selection")')
    await expect(page.locator('.legacy-workflow__section:has-text("Range Builder")')).toContainText('Applied 3 page(s) from 2 range block(s).')

    await page.click('button:has-text("Generate output")')
    await expect(page.locator('.pdf-output-list')).toContainText('_extract.pdf')

    await page.selectOption('#extract-mode-select', 'ranges')
    await page.click('button:has-text("Generate output")')
    await expect(page.locator('.pdf-output-list')).toContainText('_range_1-2.pdf')
    await expect(page.locator('.pdf-output-list')).toContainText('_range_4-4.pdf')

    runtime.assertClean()
  })

  test('image packet builder supports image reorder, preview, and packet output', async ({ page }) => {
    const runtime = watchRuntime(page)

    await page.goto('/apps/pdf-studio.html?tool=image', { waitUntil: 'networkidle' })
    await attachFilesToInput(page, '#image-packet-input', [
      makePngFixture('clinic-photo-a.png', PNG_FIXTURE_A),
      makePngFixture('clinic-photo-b.png', PNG_FIXTURE_B)
    ])

    await expect(page.locator('#image-packet-status')).toContainText('2 image(s) loaded')
    await expect(page.locator('.legacy-workflow__section:has-text("Preflight")')).toContainText('2 image(s) queued')

    const tiles = page.locator('.pdf-thumb-tile')
    await expect(tiles).toHaveCount(2)
    await tiles.nth(1).dragTo(tiles.nth(0))

    await page.fill('.pdf-thumb-tile:first-child input[placeholder="Optional caption"]', 'Anterior lesion photo')
    await page.click('button:has-text("Build PDF packet")')
    await expect(page.locator('.pdf-output-list')).toContainText('image_packet_')

    runtime.assertClean()
  })

  test('stamp tool previews template and generates stamped output', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('stamp-fixture.pdf', 3)

    await page.goto('/apps/pdf-studio.html?tool=stamp', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, fixture)
    await expect(page.locator('#stamp-file-status')).toContainText('(3 pages)')

    await page.fill('#stamp-label-text', 'Clinic Packet')
    await page.check('#stamp-enable-bates')
    await page.fill('#stamp-bates-prefix', 'RF-')
    await page.fill('#stamp-bates-start', '100')
    await page.selectOption('#stamp-position', 'bottom-right')

    await expect(page.locator('.legacy-workflow__section:has-text("Preflight")')).toContainText('Applying template to 3 page(s)')
    await expect(page.locator('.legacy-workflow__section:has-text("Preview") canvas')).toBeVisible()

    await page.click('button:has-text("Apply stamps")')
    await expect(page.locator('.pdf-output-list')).toContainText('_stamped.pdf')

    runtime.assertClean()
  })

  test('packet assembler supports separators, toc, and output build', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixtureA = await makePdfFixture('labs.pdf', 2)
    const fixtureB = await makePdfFixture('pathology.pdf', 1)

    await page.goto('/apps/pdf-studio.html?tool=assemble', { waitUntil: 'networkidle' })
    await page.locator('#assembler-file-input').setInputFiles([fixtureA, fixtureB])
    await expect(page.locator('#assembler-file-status')).toContainText('2 PDF block(s) ready')

    await page.click('button:has-text("+ Insert separator page")')
    await page.fill('input[placeholder="Separator title"]', 'Pathology Divider')
    await page.check('#assembler-include-toc')
    await expect(page.locator('.legacy-workflow__section:has-text("Preflight")')).toContainText('Separators: 1')

    await page.click('button:has-text("Assemble packet")')
    await expect(page.locator('.pdf-output-list')).toContainText('assembled_packet_')

    runtime.assertClean()
  })

  test('metadata tool shows before/after diff and scrubs fields', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('metadata-fixture.pdf', 2, {
      title: 'Sensitive Packet',
      author: 'Derm Team'
    })
    const fixturePath = await writeFixtureToTempPath(fixture)

    await page.goto('/apps/pdf-studio.html?tool=metadata', { waitUntil: 'networkidle' })
    await page.locator('#metadata-file-input').setInputFiles(fixturePath)
    await expect(page.locator('#metadata-file-status')).toContainText('metadata-fixture.pdf')

    await expect(page.locator('.legacy-workflow__section:has-text("Metadata Diff")')).toContainText('Sensitive Packet')
    await expect(page.locator('.legacy-workflow__section:has-text("What this does / does not do")')).toContainText('not de-identification')

    await page.fill('#metadata-new-title', 'Consult Note')
    await page.fill('#metadata-new-author', 'Clinic Team')
    await page.click('button:has-text("Scrub metadata")')
    await expect(page.locator('.pdf-output-list')).toContainText('_metadata_scrubbed.pdf')
    await expect(page.locator('.legacy-workflow__section:has-text("Metadata Diff")')).toContainText('Consult Note')

    runtime.assertClean()
  })

  test('PDFS-01: OCR tab is retired and ?tool=ocr falls back cleanly to organizer', async ({ page }) => {
    const runtime = watchRuntime(page)

    await page.goto('/apps/pdf-studio.html?tool=ocr', { waitUntil: 'networkidle' })
    await expect(page.locator('#pdf-studio-nav [data-tool="ocr"]')).toHaveCount(0)
    await expect(page.locator('#pdf-studio-nav [data-tool="organizer"]')).toHaveClass(/is-active/)
    await expect(page.locator('#pdf-studio-nav [data-tool="organizer"]')).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#pdf-studio-title')).toHaveText('Pages Studio')

    runtime.assertClean()
  })

  test('PDFS-02/03: metadata tool prevents DOM XSS and deeply scrubs XMP, page metadata, custom Info keys, ID, and orphaned objects', async ({ page }) => {
    const runtime = watchRuntime(page)
    const doc = await PDFDocument.create()
    const p = doc.addPage([612, 792])
    doc.setTitle('<img src=x onerror="window.__xss=true">')
    doc.setAuthor('Dr. Smith')
    doc.setProducer('SensitiveProducer 9.0')
    doc.setCreator('SensitiveCreator App')
    const infoDict = doc.context.lookupMaybe(doc.context.trailerInfo.Info, PDFDict)
    infoDict?.set(PDFName.of('CustomPHI'), doc.context.obj('MRN-99999'))
    const xmpStream = doc.context.stream('<x:xmpmeta>ConfidentialClinic</x:xmpmeta>')
    doc.catalog.set(PDFName.of('Metadata'), doc.context.register(xmpStream))
    p.node.set(PDFName.of('Metadata'), doc.context.register(doc.context.stream('<x:xmpmeta>PAGE-XMP-PHI</x:xmpmeta>')))
    p.node.set(PDFName.of('PieceInfo'), doc.context.obj({ App: doc.context.obj({ Private: 'SECRET-PIECE' }) }))
    doc.context.trailerInfo.ID = doc.context.obj(['1234', '5678'])
    doc.context.register(doc.context.obj({ Author: 'PHI-PATIENT-JANE-DOE', Title: 'MRN 123456' }))
    doc.context.register(doc.context.stream('<x:xmpmeta>ORPHAN-XMP-PHI</x:xmpmeta>'))
    const rawWithOrphans = Buffer.from(await doc.save({ useObjectStreams: false }))
    expect(rawWithOrphans.toString('latin1')).toContain('ORPHAN-XMP-PHI')
    expect(rawWithOrphans.toString('latin1')).toContain('PHI-PATIENT-JANE-DOE')
    const fixture = {
      name: 'xss-xmp-fixture.pdf',
      mimeType: 'application/pdf',
      buffer: rawWithOrphans
    }
    const fixturePath = await writeFixtureToTempPath(fixture)

    await page.goto('/apps/pdf-studio.html?tool=metadata', { waitUntil: 'networkidle' })
    await page.locator('#metadata-file-input').setInputFiles(fixturePath)
    await expect(page.locator('.legacy-workflow__section:has-text("Metadata Diff")')).toContainText('<img src=x')
    await expect(page.locator('.legacy-workflow__section:has-text("Metadata Diff")')).toContainText('Present (XMP stream)')
    expect(await page.evaluate(() => (window as unknown as { __xss?: boolean }).__xss)).toBeUndefined()

    await page.click('button:has-text("Scrub metadata")')
    await expect(page.locator('.pdf-output-list')).toContainText('_metadata_scrubbed.pdf')

    const download = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /_metadata_scrubbed\.pdf$/i, minBytes: 256 }
    )
    const scrubbedDoc = await PDFDocument.load(await readFile(download.path), {
      ignoreEncryption: true,
      updateMetadata: false
    })
    expect(scrubbedDoc.getTitle() ?? '').toBe('')
    expect(scrubbedDoc.getAuthor() ?? '').toBe('')
    expect(scrubbedDoc.getProducer() ?? '').toBe('')
    expect(scrubbedDoc.getCreator() ?? '').toBe('')
    expect(scrubbedDoc.catalog.has(PDFName.of('Metadata'))).toBe(false)
    expect(scrubbedDoc.context.trailerInfo.ID).toBeUndefined()
    expect(scrubbedDoc.getPage(0).node.has(PDFName.of('Metadata'))).toBe(false)
    expect(scrubbedDoc.getPage(0).node.has(PDFName.of('PieceInfo'))).toBe(false)
    const plainScrubbedBytes = Buffer.from(await scrubbedDoc.save({ useObjectStreams: false })).toString('latin1')
    for (const secret of ['PHI-PATIENT-JANE-DOE', 'ORPHAN-XMP-PHI', 'PAGE-XMP-PHI', 'ConfidentialClinic', 'SECRET-PIECE', 'MRN-99999']) {
      expect(plainScrubbedBytes).not.toContain(secret)
    }

    runtime.assertClean()
  })

  test('PDFS-04: stamp places labels on rotated pages accurately, preserves microgram sign, uses ISO date, and warns on ? replacement', async ({ page }) => {
    const runtime = watchRuntime(page)

    const rotatedDoc = await PDFDocument.create()
    const p = rotatedDoc.addPage([612, 792])
    p.setRotation(degrees(90))
    const rotatedFixture = {
      name: 'rotated-90.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await rotatedDoc.save())
    }

    await page.goto('/apps/pdf-studio.html?tool=organizer', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, rotatedFixture)
    await expect(page.locator('.pdf-thumb-tile')).toHaveCount(1)
    await page.click('button[data-action="rotate-right"]')
    const orgDownload = await captureDownload(
      page,
      async () => {
        await page.click('button:has-text("Save Updated PDF")')
      },
      { expectedFilename: /_organized\.pdf$/i, minBytes: 256 }
    )
    const orgPdf = await PDFDocument.load(await readFile(orgDownload.path))
    expect(orgPdf.getPage(0).getRotation().angle).toBe(180)

    // Override toLocaleDateString with Arabic-Indic non-WinAnsi date to verify ISO date output instead.
    await page.addInitScript(() => {
      Date.prototype.toLocaleDateString = () => '٢٠٢٦/١١/٣٠'
    })

    const multiRotDoc = await PDFDocument.create()
    ;[90, 180, 270].forEach((rot) => {
      const rp = multiRotDoc.addPage([612, 792])
      rp.setRotation(degrees(rot))
    })
    const stampFixture = {
      name: 'rotated-stamp.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await multiRotDoc.save())
    }

    await page.goto('/apps/pdf-studio.html?tool=stamp', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, stampFixture)
    await page.fill('#stamp-label-text', '7.5 µg/mL α/β')
    await page.check('#stamp-enable-date')
    await page.selectOption('#stamp-position', 'bottom-left')
    await page.click('button:has-text("Apply stamps")')
    await expect(page.locator('.pdf-output-list')).toContainText('_stamped.pdf')
    await expect(page.locator('.pdf-warning-note')).toContainText('unsupported character(s)')

    const stampedDownload = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /_stamped\.pdf$/i, minBytes: 256 }
    )
    const stampedBase64 = Buffer.from(await readFile(stampedDownload.path)).toString('base64')

    const verifiedPositions = await page.evaluate(async (b64) => {
      const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const pdfjsLib = (window as unknown as { pdfjsLib: any }).pdfjsLib
      const pdfDoc = await pdfjsLib.getDocument({ data: raw, disableWorker: true }).promise
      const results: Array<{ page: number; text: string; vx: number; vy: number; vh: number; vw: number }> = []
      for (let i = 1; i <= pdfDoc.numPages; i += 1) {
        const pdfPage = await pdfDoc.getPage(i)
        const viewport = pdfPage.getViewport({ scale: 1 })
        const content = await pdfPage.getTextContent()
        const fullText = content.items.map((item: any) => item.str).join('')
        const first = content.items[0]
        const [vx, vy] = viewport.convertToViewportPoint(first.transform[4], first.transform[5])
        results.push({ page: i, text: fullText, vx, vy, vw: viewport.width, vh: viewport.height })
      }
      await pdfDoc.destroy()
      return results
    }, stampedBase64)

    expect(verifiedPositions).toHaveLength(3)
    for (const item of verifiedPositions) {
      // PDF WinAnsi /mu (0xB5) may extract in pdf.js as either U+00B5 or Unicode U+03BC; never ASCII 'ug/mL'
      expect(item.text).toMatch(/7\.5 [\u00B5\u03BC]g\/mL/)
      expect(item.text).toMatch(/\d{4}-\d{2}-\d{2}/)
      expect(item.text).not.toContain('7.5 ug/mL')
      // In pdf.js viewport coords (origin top-left, y down), "bottom-left" at 72pt margin must sit near bottom (vy > vh - 100) and left (vx < 100)
      expect(item.vx).toBeGreaterThanOrEqual(60)
      expect(item.vx).toBeLessThanOrEqual(90)
      expect(item.vy).toBeGreaterThan(item.vh - 100)
      expect(item.vy).toBeLessThan(item.vh - 50)
    }

    // Check header preset on /Rotate 90 and 270 also lands near top (vy < 120)
    await page.selectOption('#stamp-position', 'header')
    await page.click('button:has-text("Apply stamps")')
    const headerDownload = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /_stamped\.pdf$/i, minBytes: 256 }
    )
    const headerBase64 = Buffer.from(await readFile(headerDownload.path)).toString('base64')
    const headerPositions = await page.evaluate(async (b64) => {
      const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const pdfjsLib = (window as unknown as { pdfjsLib: any }).pdfjsLib
      const pdfDoc = await pdfjsLib.getDocument({ data: raw, disableWorker: true }).promise
      const results: Array<{ vy: number }> = []
      for (let i = 1; i <= pdfDoc.numPages; i += 1) {
        const pdfPage = await pdfDoc.getPage(i)
        const viewport = pdfPage.getViewport({ scale: 1 })
        const first = (await pdfPage.getTextContent()).items[0]
        const [, vy] = viewport.convertToViewportPoint(first.transform[4], first.transform[5])
        results.push({ vy })
      }
      await pdfDoc.destroy()
      return results
    }, headerBase64)
    for (const h of headerPositions) {
      expect(h.vy).toBeGreaterThan(40)
      expect(h.vy).toBeLessThan(120)
    }

    runtime.assertClean()
  })

  test('image tool applies EXIF orientation once and honors user rotation without stretching', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.goto('/apps/pdf-studio.html?tool=image', { waitUntil: 'networkidle' })

    // Create two EXIF-tagged JPEGs in browser: raw stored size 160x80 with Orientation=6 and Orientation=3
    const [exif6Bytes, exif3Bytes] = await page.evaluate(async () => {
      const buildExifJpeg = async (orientation: number) => {
        const c = document.createElement('canvas')
        c.width = 160
        c.height = 80
        const ctx = c.getContext('2d')!
        ctx.fillStyle = '#cc2222'
        ctx.fillRect(0, 0, 160, 40)
        ctx.fillStyle = '#2244cc'
        ctx.fillRect(0, 40, 160, 40)
        const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.92))
        const src = new Uint8Array(await blob.arrayBuffer())
        // 32-byte big-endian EXIF APP1 segment (tag 0x0112 = orientation) inserted right after SOI (FF D8)
        const app1 = new Uint8Array([
          0xff, 0xe1, 0x00, 0x1e,
          0x45, 0x78, 0x69, 0x66, 0x00, 0x00,
          0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08,
          0x00, 0x01,
          0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, orientation, 0x00, 0x00
        ])
        const out = new Uint8Array(2 + app1.length + (src.length - 2))
        out.set(src.slice(0, 2), 0)
        out.set(app1, 2)
        out.set(src.slice(2), 2 + app1.length)
        return Array.from(out)
      }
      return [await buildExifJpeg(6), await buildExifJpeg(3)]
    })

    const exif6Path = await writeFixtureToTempPath({
      name: 'portrait-exif6.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(exif6Bytes)
    })
    const exif3Path = await writeFixtureToTempPath({
      name: 'upside-down-exif3.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(exif3Bytes)
    })

    await page.locator('#image-packet-input').setInputFiles([exif6Path, exif3Path])
    await expect(page.locator('.pdf-thumb-tile')).toHaveCount(2)
    await page.selectOption('#packet-page-size', 'auto')

    // Rotate the EXIF=3 tile by +90 deg so page 2 turns portrait (80x160) while page 1 stays portrait upright (80x160)
    const rotateSecond = page.locator('.pdf-thumb-tile').nth(1).locator('button:has-text("Rotate")')
    await rotateSecond.click()

    await page.click('button:has-text("Build PDF packet")')
    const packetDownload = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /^image_packet_.*\.pdf$/i, minBytes: 512 }
    )
    const packetDoc = await PDFDocument.load(await readFile(packetDownload.path))
    expect(packetDoc.getPageCount()).toBe(2)
    expect(packetDoc.getPage(0).getSize()).toEqual({ width: 80, height: 160 })
    expect(packetDoc.getPage(1).getSize()).toEqual({ width: 80, height: 160 })

    // Verify rotating EXIF=6 image +90 deg turns it landscape 160x80 (single orientation + user turn)
    await page.locator('.pdf-thumb-tile').nth(0).locator('button:has-text("Rotate")').click()
    await page.click('button:has-text("Build PDF packet")')
    const rotatedPacketDownload = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /^image_packet_.*\.pdf$/i, minBytes: 512 }
    )
    const rotatedPacketDoc = await PDFDocument.load(await readFile(rotatedPacketDownload.path))
    expect(rotatedPacketDoc.getPage(0).getSize()).toEqual({ width: 160, height: 80 })

    runtime.assertClean()
  })

  test('PDFS-05: textextract preserves paragraph structure without newline ? corruption and handles corrupt PDF errors', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('textextract-fixture.pdf', 1)

    await page.goto('/apps/pdf-studio.html?tool=textextract', { waitUntil: 'networkidle' })
    await attachPdfToFirstInput(page, fixture)
    await expect(page.locator('#textextract-file-status')).toContainText('(1 pages)')
    await page.click('button:has-text("Extract text")')
    await expect(page.locator('.pdf-output-list')).toContainText('_text_extract.pdf')
    await expect(page.locator('.pdf-warning-note')).toHaveCount(0)

    const extractDownload = await captureDownload(
      page,
      async () => {
        await page.click('.pdf-output-list a:has-text("Download")')
      },
      { expectedFilename: /_text_extract\.pdf$/i, minBytes: 256 }
    )
    const extractedBase64 = Buffer.from(await readFile(extractDownload.path)).toString('base64')
    const extractedLines = await page.evaluate(async (b64) => {
      const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const pdfjsLib = (window as unknown as { pdfjsLib: any }).pdfjsLib
      const pdfDoc = await pdfjsLib.getDocument({ data: raw, disableWorker: true }).promise
      const p1 = await pdfDoc.getPage(1)
      const content = await p1.getTextContent()
      const items = content.items.map((it: any) => ({ str: it.str, y: it.transform[5] }))
      await pdfDoc.destroy()
      return items
    }, extractedBase64)
    const joinedText = extractedLines.map((item) => item.str).join(' ')
    expect(joinedText).toContain('Body text for OCR and extraction checks')
    expect(joinedText).not.toContain('?')
    const uniqueYs = new Set(extractedLines.filter((i) => i.str.trim()).map((i) => Math.round(i.y)))
    expect(uniqueYs.size).toBeGreaterThanOrEqual(2)

    await page.locator('#textextract-file-input').setInputFiles({
      name: 'corrupt.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('not-a-valid-pdf')
    })
    await expect(page.locator('#textextract-file-status')).toContainText('Failed to load PDF')

    runtime.assertClean()
  })

  test('compress tool supports both raster and preserve-text attempt flows', async ({ page }) => {
    const runtime = watchRuntime(page)
    const fixture = await makePdfFixture('compress-fixture.pdf', 3)

    await page.goto('/apps/pdf-studio.html?tool=compress', { waitUntil: 'networkidle' })
    await attachFilesToInput(page, '#compress-file-input', [fixture])
    await expect(page.locator('#compress-file-status')).toContainText('(3 pages)')

    await page.selectOption('#compress-mode', 'raster')
    await page.click('button:has-text("Reduce file size")')
    await expect(page.locator('.pdf-output-list')).toContainText('_compressed.pdf')
    await expect(page.locator('.pdf-output-list')).toContainText('Rasterized pages:')

    await page.selectOption('#compress-mode', 'preserve')
    await page.selectOption('#compress-scope', 'selected')
    await page.fill('#compress-range', '1-2')
    await page.click('button:has-text("Reduce file size")')
    await expect(page.locator('.pdf-output-list')).toContainText('Untouched pages:')
    await expect(page.locator('.pdf-progress-row progress')).toHaveAttribute('value', /100|99/)

    runtime.assertClean()
  })

  test('legacy PDF routes redirect into studio deep links', async ({ page }) => {
    const redirects = [
      ['/apps/PDF%20Merger.html', '/apps/pdf-studio.html?tool=assemble'],
      ['/apps/PDF%20Splitter.html', '/apps/pdf-studio.html?tool=extract'],
      ['/apps/textExtractor.html', '/apps/pdf-studio.html?tool=textextract']
    ] as const

    for (const [legacyRoute, target] of redirects) {
      await page.goto(legacyRoute, { waitUntil: 'domcontentloaded' })
      await expect(page).toHaveURL(new RegExp(escapeForRegExp(target)))
    }
  })
})
