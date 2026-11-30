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
  formatWinAnsiWarning,
  loadPdfFromFile,
  renderPreviewPage,
  revokeOutputUrls,
  sanitizeWinAnsiWithReport,
  toWinAnsiSafeText
} from './common.js'

export const id = 'stamp'
export const navLabel = 'Mark & Number'
export const label = 'Mark & Number'
export const description = 'Apply page numbers, Bates labels, and date/document stamps with safe margins and preview-first controls.'

export function resolvePosition(pageWidth, pageHeight, textWidth, margin, preset) {
  const yBottom = margin
  const yFooter = Math.max(16, Math.round(margin * 0.5))
  const yTop = pageHeight - margin - 12

  switch (preset) {
    case 'bottom-left':
      return { x: margin, y: yBottom }
    case 'bottom-center':
      return { x: (pageWidth - textWidth) / 2, y: yBottom }
    case 'header':
      return { x: margin, y: yTop }
    case 'footer':
      return { x: margin, y: yFooter }
    case 'bottom-right':
    default:
      return { x: pageWidth - textWidth - margin, y: yBottom }
  }
}

export function formatBates(prefix, base, index) {
  const safeBase = Number.isFinite(base) ? Math.max(0, Math.trunc(base)) : 1
  const safeIndex = Math.max(0, Math.trunc(index || 0))
  const serial = String(safeBase + safeIndex).padStart(6, '0')
  return `${prefix}${serial}`
}

function toPdfRotationDegrees(angle) {
  if (typeof globalThis.PDFLib?.degrees === 'function') {
    return globalThis.PDFLib.degrees(angle)
  }
  return { type: 'degrees', angle }
}

export function resolveRotatedDrawCoords(page, targetX, targetY) {
  const { width, height } = page.getSize()
  const rawAngle = page.getRotation()?.angle || 0
  const angle = ((rawAngle % 360) + 360) % 360
  if (angle === 90) {
    return { x: width - targetY, y: targetX, rotate: toPdfRotationDegrees(90) }
  }
  if (angle === 180) {
    return { x: width - targetX, y: height - targetY, rotate: toPdfRotationDegrees(180) }
  }
  if (angle === 270) {
    return { x: targetY, y: height - targetX, rotate: toPdfRotationDegrees(270) }
  }
  return { x: targetX, y: targetY, rotate: toPdfRotationDegrees(0) }
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  let loadedDocument = null
  let dropzone = null
  let previewRenderVersion = 0
  let previewRenderChain = Promise.resolve()

  const loadSection = createSection('Load PDF')

  const formSection = createSection('Stamp Template')
  const formGrid = document.createElement('div')
  formGrid.className = 'pdf-form-grid columns-2'
  formGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label><input type="checkbox" id="stamp-enable-page-number" checked> Page numbers (Page X of Y)</label>
      <label><input type="checkbox" id="stamp-enable-bates"> Bates numbering</label>
      <label><input type="checkbox" id="stamp-enable-date"> Date stamp</label>
    </div>
    <div class="legacy-workflow__field">
      <label for="stamp-label-text">Document label</label>
      <input id="stamp-label-text" type="text" placeholder="e.g., Clinic packet">
      <label for="stamp-bates-prefix">Bates prefix + start</label>
      <div class="pdf-form-grid columns-2">
        <input id="stamp-bates-prefix" type="text" placeholder="RF-">
        <input id="stamp-bates-start" type="number" min="1" value="1">
      </div>
    </div>
  `
  const placementGrid = document.createElement('div')
  placementGrid.className = 'pdf-form-grid columns-2'
  placementGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="stamp-position">Position</label>
      <select id="stamp-position">
        <option value="bottom-right">Bottom right</option>
        <option value="bottom-center">Bottom center</option>
        <option value="bottom-left">Bottom left</option>
        <option value="header">Header left</option>
        <option value="footer">Footer left</option>
      </select>
    </div>
    <div class="legacy-workflow__field">
      <label for="stamp-margin">Safe margin</label>
      <select id="stamp-margin">
        <option value="36">36pt (0.5")</option>
        <option value="54">54pt (0.75")</option>
        <option value="72" selected>72pt (1")</option>
      </select>
    </div>
  `
  const pageScope = document.createElement('div')
  pageScope.className = 'pdf-form-grid columns-2'
  pageScope.innerHTML = `
    <label class="legacy-workflow__status"><input type="radio" name="stamp-scope" value="all" checked> Apply to all pages</label>
    <div class="legacy-workflow__field">
      <label for="stamp-range">Selected pages (if scope selected)</label>
      <input id="stamp-range" type="text" placeholder="e.g., 1-3, 8" disabled>
    </div>
  `
  const selectedScopeLabel = document.createElement('label')
  selectedScopeLabel.className = 'legacy-workflow__status'
  selectedScopeLabel.innerHTML = '<input type="radio" name="stamp-scope" value="selected"> Apply only selected pages'
  pageScope.prepend(selectedScopeLabel)

  formSection.append(formGrid, placementGrid, pageScope)

  const primaryEmpty = createEmptyState('No PDF loaded', 'Choose a PDF file to configure stamps and preview placement.')

  const previewSection = createSection('Preview')
  const previewFrame = document.createElement('div')
  previewFrame.className = 'pdf-preview-frame'
  const previewEmpty = createEmptyState('No PDF loaded', 'Load a PDF to see a representative preview with stamp placement.')
  const previewCanvas = document.createElement('canvas')
  previewCanvas.hidden = true
  previewFrame.append(previewEmpty, previewCanvas)
  previewSection.append(previewFrame)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Load a PDF to configure stamp placement.', 'legacy-workflow__status')
  preflightSection.append(preflightText)

  const outputSection = createSection('Output')
  const runButton = document.createElement('button')
  runButton.type = 'button'
  runButton.className = 'cl-btn-primary legacy-focus-ring'
  runButton.textContent = 'Apply stamps'
  runButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load a PDF and apply stamps to download the updated file.'))
  outputSection.append(runButton, outputList)

  const rangeInput = pageScope.querySelector('#stamp-range')

  const syncRangeInputState = () => {
    const scope = formSection.querySelector('input[name="stamp-scope"]:checked')?.value || 'all'
    rangeInput.disabled = scope !== 'selected'
  }

  const getTemplateLines = (pageNumber, totalPages, itemIndex) => {
    const lines = []
    const enablePageNumber = formGrid.querySelector('#stamp-enable-page-number').checked
    const enableBates = formGrid.querySelector('#stamp-enable-bates').checked
    const enableDate = formGrid.querySelector('#stamp-enable-date').checked
    const labelText = formGrid.querySelector('#stamp-label-text').value.trim()

    if (labelText) lines.push(labelText)
    if (enablePageNumber) lines.push(`Page ${pageNumber} of ${totalPages}`)
    if (enableBates) {
      const prefix = formGrid.querySelector('#stamp-bates-prefix').value || 'RF-'
      const start = Number.parseInt(formGrid.querySelector('#stamp-bates-start').value || '1', 10)
      lines.push(formatBates(prefix, start, itemIndex))
    }
    if (enableDate) {
      lines.push(new Date().toISOString().slice(0, 10))
    }
    return lines
  }

  const getTargetPages = () => {
    const scope = formSection.querySelector('input[name="stamp-scope"]:checked')?.value || 'all'
    if (!loadedDocument) return []

    if (scope === 'all') {
      return Array.from({ length: loadedDocument.pageCount }, (_, index) => index + 1)
    }

    const rangeExpression = rangeInput.value.trim()
    if (!rangeExpression) return []
    return parseRangeExpression(rangeExpression, loadedDocument.pageCount).pages
  }

  const refreshPreview = async () => {
    if (!loadedDocument) return

    const currentRenderVersion = ++previewRenderVersion
    await renderPreviewPage(loadedDocument.pdfJsDoc, 1, previewCanvas, 1)
    if (currentRenderVersion !== previewRenderVersion) return

    const canvasContext = previewCanvas.getContext('2d')
    const margin = Number.parseInt(formSection.querySelector('#stamp-margin').value, 10)
    const lines = getTemplateLines(1, loadedDocument.pageCount, 0)
    if (!lines.length) return

    canvasContext.font = '10px Helvetica, Arial, sans-serif'
    canvasContext.fillStyle = '#c2674a'
    const text = toWinAnsiSafeText(lines.join(' | '))
    const textWidth = canvasContext.measureText(text).width
    const position = resolvePosition(
      previewCanvas.width,
      previewCanvas.height,
      textWidth,
      margin,
      formSection.querySelector('#stamp-position').value
    )
    canvasContext.fillText(text, position.x, previewCanvas.height - position.y)
  }

  const schedulePreviewRefresh = () => {
    previewRenderChain = previewRenderChain
      .then(() => refreshPreview())
      .catch((error) => {
        const message = String(error?.message || error)
        if (message.includes('Cannot use the same canvas during multiple render() operations')) {
          return
        }
        console.error(error)
      })
  }

  const refreshPreflight = () => {
    syncRangeInputState()
    if (!loadedDocument) {
      preflightText.textContent = 'Load a PDF to configure stamp placement.'
      runButton.disabled = true
      return
    }

    try {
      const targetPages = getTargetPages()
      const margin = Number.parseInt(formSection.querySelector('#stamp-margin').value, 10)
      preflightText.textContent = `Applying template to ${targetPages.length} page(s). Margin: ${margin}pt.`
      runButton.disabled = targetPages.length === 0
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
      previewEmpty.remove()
      previewCanvas.hidden = false
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Apply stamps to generate a downloadable PDF.'))
      refreshPreflight()
      schedulePreviewRefresh()
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or unsupported PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'stamp-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'stamp-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, formSection, primaryEmpty)
  secondaryPanel.append(previewSection, preflightSection, outputSection)

  formSection.addEventListener('input', () => {
    refreshPreflight()
    schedulePreviewRefresh()
  })
  formSection.addEventListener('change', () => {
    refreshPreflight()
    schedulePreviewRefresh()
  })

  runButton.addEventListener('click', async () => {
    if (!loadedDocument) return

    try {
      clearElement(outputList)
      outputList.append(createParagraph('Applying stamps...', 'legacy-workflow__status'))
      context.setStatus('')
      const targetPages = getTargetPages()
      if (!targetPages.length) return

      const outputPdf = await createPdfDocument()
      const copiedPages = await outputPdf.copyPages(
        loadedDocument.pdfLibDoc,
        Array.from({ length: loadedDocument.pageCount }, (_, index) => index)
      )
      copiedPages.forEach((page) => outputPdf.addPage(page))

      const { StandardFonts, rgb } = PDFLib
      const font = await outputPdf.embedFont(StandardFonts.Helvetica)
      let totalReplaced = 0

      targetPages.forEach((pageNumber, index) => {
        const page = outputPdf.getPage(pageNumber - 1)
        const lines = getTemplateLines(pageNumber, loadedDocument.pageCount, index)
        if (!lines.length) return

        const margin = Number.parseInt(formSection.querySelector('#stamp-margin').value, 10)
        const position = formSection.querySelector('#stamp-position').value
        const { text, replacedCount } = sanitizeWinAnsiWithReport(lines.join(' | '), font)
        totalReplaced += replacedCount
        const fontSize = 10
        const textWidth = font.widthOfTextAtSize(text, fontSize)
        const pageSize = page.getSize()
        const rawAngle = ((page.getRotation()?.angle || 0) % 360 + 360) % 360
        const visualWidth = rawAngle === 90 || rawAngle === 270 ? pageSize.height : pageSize.width
        const visualHeight = rawAngle === 90 || rawAngle === 270 ? pageSize.width : pageSize.height
        const placement = resolvePosition(visualWidth, visualHeight, textWidth, margin, position)
        const coords = resolveRotatedDrawCoords(page, placement.x, placement.y)

        page.drawText(text, {
          x: coords.x,
          y: coords.y,
          size: fontSize,
          font,
          rotate: coords.rotate,
          color: rgb(0.12, 0.2, 0.26)
        })
      })

      const bytes = await outputPdf.save()
      const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_stamped.pdf`
      clearElement(outputList)
      if (totalReplaced > 0) {
        const warningText = formatWinAnsiWarning(totalReplaced)
        context.setStatus(warningText, 'warning')
        outputList.append(createParagraph(`Warning: ${warningText}`, 'pdf-warning-note legacy-workflow__status'))
      }
      outputList.append(
        createParagraph(`Stamped ${targetPages.length} page(s). Output size: ${formatBytes(bytes.byteLength || bytes.length || 0)}.`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )
    } catch (error) {
      console.error(error)
      context.setStatus(`Stamping failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-stamp', [
    'Configure your stamp template and safe margin before running.',
    'Use selected-pages mode when only parts of a packet should be labeled.',
    'Check preview to verify placement before generating output.'
  ])

  return () => {
    dropzone?.destroy()
    destroyLoadedPdf(loadedDocument)
    revokeOutputUrls(outputList)
  }
}
