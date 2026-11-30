import { createPdfDocument } from '../core/pdflib-runtime.js'
import { parseRangeExpression } from '../core/range-parser.js'
import {
  clearElement,
  createEmptyState,
  createFileDropzone,
  createOutputLink,
  createParagraph,
  destroyLoadedPdf,
  formatBytes,
  loadPdfFromFile,
  revokeOutputUrls
} from './common.js'

export const id = 'compress'
export const navLabel = 'Reduce Size'
export const label = 'Reduce File Size'
export const description = 'Compress PDF size with deterministic raster mode or preserve-text attempt mode with per-page reporting.'

async function renderPageAsJpeg(pdfJsDoc, pageNumber, scale, quality) {
  const page = await pdfJsDoc.getPage(pageNumber)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.floor(viewport.width)
  canvas.height = Math.floor(viewport.height)
  const context = canvas.getContext('2d', { alpha: false })
  await page.render({ canvasContext: context, viewport }).promise

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  canvas.width = 0
  canvas.height = 0
  if (!blob) throw new Error(`Failed to rasterize page ${pageNumber}`)
  const bytes = new Uint8Array(await blob.arrayBuffer())
  return {
    bytes,
    width: viewport.width,
    height: viewport.height
  }
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  let loadedDocument = null
  let dropzone = null
  let cancelSignal = { cancelled: false }

  const loadSection = createSection('Load PDF')

  const optionsSection = createSection('Compression Mode')
  const optionsGrid = document.createElement('div')
  optionsGrid.className = 'pdf-form-grid columns-2'
  optionsGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="compress-mode">Mode</label>
      <select id="compress-mode">
        <option value="raster">Fast & effective (rasterize pages)</option>
        <option value="preserve">Preserve-text attempt (mixed strategy)</option>
      </select>
    </div>
    <div class="legacy-workflow__field">
      <label for="compress-dpi">Target DPI</label>
      <select id="compress-dpi">
        <option value="96">96 DPI (smallest)</option>
        <option value="120" selected>120 DPI (balanced)</option>
        <option value="150">150 DPI (higher quality)</option>
      </select>
    </div>
  `
  const scopeGrid = document.createElement('div')
  scopeGrid.className = 'pdf-form-grid columns-2'
  scopeGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="compress-scope">Page scope</label>
      <select id="compress-scope">
        <option value="all">All pages</option>
        <option value="selected">Selected range</option>
      </select>
    </div>
    <div class="legacy-workflow__field">
      <label for="compress-range">Range (if selected scope)</label>
      <input id="compress-range" type="text" placeholder="e.g., 1-3, 10-12" disabled>
    </div>
  `
  optionsSection.append(optionsGrid, scopeGrid)

  const warningText = document.createElement('p')
  warningText.className = 'legacy-workflow__status'
  warningText.textContent = 'Raster mode can remove selectable text and accessibility metadata.'
  optionsSection.append(warningText)

  const primaryEmpty = createEmptyState('No PDF loaded', 'Choose a PDF file to estimate size and configure compression settings.')

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Load a PDF to compute compression settings.', 'legacy-workflow__status')
  const progressWrap = document.createElement('div')
  progressWrap.className = 'pdf-progress-row'
  const progressBar = document.createElement('progress')
  progressBar.max = 100
  progressBar.value = 0
  const progressLabel = createParagraph('Idle', 'legacy-workflow__status')
  progressWrap.append(progressBar, progressLabel)
  preflightSection.append(preflightText, progressWrap)

  const outputSection = createSection('Output')
  const actions = document.createElement('div')
  actions.className = 'legacy-workflow__actions'
  const runButton = document.createElement('button')
  runButton.type = 'button'
  runButton.className = 'cl-btn-primary legacy-focus-ring'
  runButton.textContent = 'Reduce file size'
  runButton.disabled = true
  const cancelButton = document.createElement('button')
  cancelButton.type = 'button'
  cancelButton.className = 'cl-btn-secondary legacy-focus-ring'
  cancelButton.textContent = 'Cancel'
  cancelButton.disabled = true
  actions.append(runButton, cancelButton)
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load a PDF and run compression to generate output.'))
  outputSection.append(actions, outputList)

  const modeSelect = optionsGrid.querySelector('#compress-mode')
  const dpiSelect = optionsGrid.querySelector('#compress-dpi')
  const scopeSelect = scopeGrid.querySelector('#compress-scope')
  const rangeInput = scopeGrid.querySelector('#compress-range')

  const getTargetPages = () => {
    if (!loadedDocument) return []
    if (scopeSelect.value === 'all') {
      return Array.from({ length: loadedDocument.pageCount }, (_, index) => index + 1)
    }
    if (!rangeInput.value.trim()) return []
    return parseRangeExpression(rangeInput.value, loadedDocument.pageCount).pages
  }

  const refreshPreflight = () => {
    rangeInput.disabled = scopeSelect.value !== 'selected'
    if (!loadedDocument) {
      runButton.disabled = true
      preflightText.textContent = 'Load a PDF to compute compression settings.'
      return
    }

    try {
      const targetPages = getTargetPages()
      const mode = modeSelect.value === 'raster' ? 'Rasterize selected pages' : 'Preserve-text attempt'
      preflightText.textContent = `Input size: ${formatBytes(loadedDocument.file.size)}. Target pages: ${targetPages.length}. Mode: ${mode}.`
      runButton.disabled = targetPages.length === 0
      warningText.textContent = modeSelect.value === 'raster'
        ? 'Raster mode usually yields larger quality loss but stronger compression.'
        : 'Preserve-text attempt keeps text-heavy pages intact and rasterizes image-dominant pages.'
    } catch (error) {
      preflightText.textContent = error?.message || 'Invalid page range.'
      runButton.disabled = true
    }
  }

  const handleLoadFiles = async (files) => {
    const file = files[0]
    if (!file) return
    try {
      context.setStatus('')
      const nextDocument = await loadPdfFromFile(file)
      destroyLoadedPdf(loadedDocument)
      loadedDocument = nextDocument
      dropzone.setStatus(`${file.name} (${loadedDocument.pageCount} pages)`)
      primaryEmpty.remove()
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Reduce file size to generate a downloadable PDF.'))
      refreshPreflight()
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or unsupported PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'compress-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'compress-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, optionsSection, primaryEmpty)
  secondaryPanel.append(preflightSection, outputSection)

  optionsSection.addEventListener('input', refreshPreflight)
  optionsSection.addEventListener('change', refreshPreflight)

  cancelButton.addEventListener('click', () => {
    cancelSignal.cancelled = true
  })

  runButton.addEventListener('click', async () => {
    if (!loadedDocument) return

    cancelSignal = { cancelled: false }
    runButton.disabled = true
    cancelButton.disabled = false

    try {
      context.setStatus('')
      const targetPages = new Set(getTargetPages())
      const mode = modeSelect.value
      const dpi = Number.parseInt(dpiSelect.value, 10)
      const scale = dpi / 72
      const jpegQuality = mode === 'raster' ? 0.65 : 0.75

      const outputPdf = await createPdfDocument()
      const rasterizedPages = []
      const untouchedPages = []

      for (let pageNumber = 1; pageNumber <= loadedDocument.pageCount; pageNumber += 1) {
        if (cancelSignal.cancelled) {
          break
        }

        const progressValue = Math.round((pageNumber / loadedDocument.pageCount) * 100)
        progressBar.value = progressValue
        progressLabel.textContent = `Processing page ${pageNumber} of ${loadedDocument.pageCount}`

        const shouldProcess = targetPages.has(pageNumber)
        if (!shouldProcess) {
          const copied = await outputPdf.copyPages(loadedDocument.pdfLibDoc, [pageNumber - 1])
          outputPdf.addPage(copied[0])
          untouchedPages.push(pageNumber)
          continue
        }

        let shouldRasterize = mode === 'raster'

        if (mode === 'preserve') {
          const page = await loadedDocument.pdfJsDoc.getPage(pageNumber)
          const textContent = await page.getTextContent()
          const textLength = textContent.items.map((item) => item.str || '').join(' ').trim().length
          shouldRasterize = textLength < 120
        }

        if (!shouldRasterize) {
          const copied = await outputPdf.copyPages(loadedDocument.pdfLibDoc, [pageNumber - 1])
          outputPdf.addPage(copied[0])
          untouchedPages.push(pageNumber)
          continue
        }

        const rasterized = await renderPageAsJpeg(loadedDocument.pdfJsDoc, pageNumber, scale, jpegQuality)
        const embedded = await outputPdf.embedJpg(rasterized.bytes)
        const page = outputPdf.addPage([rasterized.width, rasterized.height])
        page.drawImage(embedded, {
          x: 0,
          y: 0,
          width: rasterized.width,
          height: rasterized.height
        })
        rasterizedPages.push(pageNumber)
      }

      if (cancelSignal.cancelled) {
        clearElement(outputList)
        outputList.append(createParagraph('Compression cancelled. Partial output discarded.', 'legacy-workflow__status'))
        progressLabel.textContent = 'Cancelled'
        return
      }

      const bytes = await outputPdf.save()
      const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_compressed.pdf`
      clearElement(outputList)

      outputList.append(
        createParagraph(`Output size: ${formatBytes(bytes.byteLength || bytes.length || 0)} (input ${formatBytes(loadedDocument.file.size)}).`, 'legacy-workflow__status'),
        createParagraph(`Rasterized pages: ${rasterizedPages.length ? rasterizedPages.join(', ') : 'none'}.`, 'legacy-workflow__status'),
        createParagraph(`Untouched pages: ${untouchedPages.length ? untouchedPages.join(', ') : 'none'}.`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )

      progressBar.value = 100
      progressLabel.textContent = 'Completed'
    } catch (error) {
      console.error(error)
      progressLabel.textContent = 'Failed'
      context.setStatus(`Compression failed: ${error?.message || 'unknown error.'}`, 'error')
    } finally {
      runButton.disabled = !loadedDocument
      cancelButton.disabled = true
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-compress', [
    'Choose raster mode for strongest size reduction when text selectability is less critical.',
    'Use preserve-text attempt to keep text-heavy pages untouched when possible.',
    'Review per-page rasterization summary before sharing the compressed output.'
  ])

  return () => {
    cancelSignal.cancelled = true
    dropzone?.destroy()
    destroyLoadedPdf(loadedDocument)
    revokeOutputUrls(outputList)
  }
}
