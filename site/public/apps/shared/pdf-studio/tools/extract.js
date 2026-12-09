import { createPdfDocument } from '../core/pdflib-runtime.js'
import { parseRangeExpression } from '../core/range-parser.js'
import {
  clearElement,
  createEmptyState,
  createFileDropzone,
  createOutputLink,
  createParagraph,
  createThumbnailBoard,
  destroyLoadedPdf,
  formatBytes,
  loadPdfFromFile,
  renderPreviewPage,
  revokeOutputUrls
} from './common.js'

export const id = 'extract'
export const navLabel = 'Extract & Split'
export const label = 'Extract & Split'
export const description = 'Select pages by click or range expression and export one file or multiple split outputs.'

function uniqueSorted(values) {
  return Array.from(new Set(values)).sort((first, second) => first - second)
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  let loadedDocument = null
  let selectedPages = new Set()
  let boardController = null
  let dropzone = null

  const loadSection = createSection('Load PDF')

  const rangeSection = createSection('Range Builder')
  const rangeGrid = document.createElement('div')
  rangeGrid.className = 'pdf-form-grid columns-2'
  rangeGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="extract-range-input">Pages to extract</label>
      <input id="extract-range-input" type="text" placeholder="e.g. 1-3, 7, 10-12">
    </div>
    <div class="legacy-workflow__field">
      <label for="extract-mode-select">Output mode</label>
      <select id="extract-mode-select">
        <option value="single">Extract to one PDF</option>
        <option value="ranges">Split by range blocks</option>
        <option value="per-page">Split per selected page</option>
      </select>
    </div>
  `
  const applyRangeButton = document.createElement('button')
  applyRangeButton.type = 'button'
  applyRangeButton.className = 'cl-btn-secondary legacy-focus-ring'
  applyRangeButton.textContent = 'Apply range selection'
  const rangeValidation = createParagraph('Type ranges to auto-select pages.', 'legacy-workflow__status')
  rangeSection.append(rangeGrid, applyRangeButton, rangeValidation)

  const boardSection = createSection('Thumbnail Board')
  const board = document.createElement('div')
  board.className = 'pdf-thumb-board'
  board.append(createEmptyState('No pages to show', 'Load a PDF to see page thumbnails.'))
  boardSection.append(board)

  const inspectorSection = createSection('Inspector')
  const previewFrame = document.createElement('div')
  previewFrame.className = 'pdf-preview-frame'
  const previewEmpty = createEmptyState('No PDF loaded', 'Choose a PDF file to preview and verify page selection.')
  const previewCanvas = document.createElement('canvas')
  previewCanvas.hidden = true
  previewFrame.append(previewEmpty, previewCanvas)
  inspectorSection.append(previewFrame)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Load a PDF and select pages to extract.', 'legacy-workflow__status')
  preflightSection.append(preflightText)

  const outputSection = createSection('Output')
  const runButton = document.createElement('button')
  runButton.className = 'cl-btn-primary legacy-focus-ring'
  runButton.type = 'button'
  runButton.textContent = 'Generate output'
  runButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load a PDF and generate output to see downloads here.'))
  outputSection.append(runButton, outputList)

  const rangeInput = rangeGrid.querySelector('#extract-range-input')
  const modeSelect = rangeGrid.querySelector('#extract-mode-select')

  const refreshPreflight = () => {
    if (!loadedDocument) {
      runButton.disabled = true
      preflightText.textContent = 'Load a PDF and select pages to extract.'
      return
    }

    const selectedCount = selectedPages.size
    const mode = modeSelect.value
    const modeLabel = mode === 'single' ? 'one file' : mode === 'ranges' ? 'files per range block' : 'files per selected page'
    preflightText.textContent = `Selected ${selectedCount} page(s) from ${loadedDocument.pageCount}. Output mode: ${modeLabel}.`
    runButton.disabled = selectedCount === 0
  }

  const showPreview = async (pageNumber) => {
    if (!loadedDocument || !pageNumber) return
    await renderPreviewPage(loadedDocument.pdfJsDoc, pageNumber, previewCanvas)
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
      selectedPages = new Set()
      previewEmpty.remove()
      previewCanvas.hidden = false

      boardController?.destroy()
      boardController = createThumbnailBoard({
        board,
        pdfJsDoc: loadedDocument.pdfJsDoc,
        pages: Array.from({ length: loadedDocument.pageCount }, (_, index) => index + 1),
        selectedPages,
        onSelectionChange(nextSelectedPages) {
          selectedPages = new Set(nextSelectedPages)
          refreshPreflight()
          const focusPage = nextSelectedPages[0]
          if (focusPage) {
            showPreview(focusPage).catch((error) => console.error(error))
          }
        }
      })

      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Choose pages, then generate output to download results.'))
      refreshPreflight()
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or unsupported PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'extract-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'extract-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, rangeSection, boardSection)
  secondaryPanel.append(inspectorSection, preflightSection, outputSection)

  applyRangeButton.addEventListener('click', () => {
    if (!loadedDocument) return
    try {
      const parsed = parseRangeExpression(rangeInput.value, loadedDocument.pageCount)
      rangeValidation.textContent = `Applied ${parsed.pages.length} page(s) from ${parsed.blocks.length} range block(s).`
      rangeValidation.dataset.tone = 'success'
      selectedPages = new Set(parsed.pages)
      boardController?.selectPages(parsed.pages)
    } catch (error) {
      rangeValidation.textContent = error.message || 'Could not parse range expression.'
      rangeValidation.dataset.tone = 'error'
    }
    refreshPreflight()
  })

  modeSelect.addEventListener('change', refreshPreflight)

  const exportSelectionAsSingle = async (selectedSortedPages) => {
    const outputPdf = await createPdfDocument()
    const copiedPages = await outputPdf.copyPages(loadedDocument.pdfLibDoc, selectedSortedPages.map((page) => page - 1))
    copiedPages.forEach((page) => outputPdf.addPage(page))
    const bytes = await outputPdf.save()
    const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_extract.pdf`
    const link = createOutputLink(filename, bytes, outputList)
    return { filename, bytes, link }
  }

  const exportSelectionAsRanges = async (selectedSortedPages) => {
    const parsed = parseRangeExpression(rangeInput.value || selectedSortedPages.join(','), loadedDocument.pageCount)
    const outputs = []

    for (let blockIndex = 0; blockIndex < parsed.blocks.length; blockIndex += 1) {
      const block = parsed.blocks[blockIndex]
      const pagesInBlock = []
      for (let page = block.start; page <= block.end; page += 1) {
        if (selectedPages.has(page)) pagesInBlock.push(page)
      }
      if (!pagesInBlock.length) continue
      const outputPdf = await createPdfDocument()
      const copiedPages = await outputPdf.copyPages(loadedDocument.pdfLibDoc, pagesInBlock.map((page) => page - 1))
      copiedPages.forEach((page) => outputPdf.addPage(page))
      const bytes = await outputPdf.save()
      const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_range_${block.start}-${block.end}.pdf`
      outputs.push({ filename, bytes, link: createOutputLink(filename, bytes, outputList) })
    }

    return outputs
  }

  const exportSelectionPerPage = async (selectedSortedPages) => {
    const outputs = []
    for (let outputIndex = 0; outputIndex < selectedSortedPages.length; outputIndex += 1) {
      const pageNumber = selectedSortedPages[outputIndex]
      const outputPdf = await createPdfDocument()
      const copiedPages = await outputPdf.copyPages(loadedDocument.pdfLibDoc, [pageNumber - 1])
      outputPdf.addPage(copiedPages[0])
      const bytes = await outputPdf.save()
      const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_page_${pageNumber}.pdf`
      outputs.push({ filename, bytes, link: createOutputLink(filename, bytes, outputList) })
    }
    return outputs
  }

  runButton.addEventListener('click', async () => {
    if (!loadedDocument) return

    const selectedSortedPages = uniqueSorted(Array.from(selectedPages))
    if (!selectedSortedPages.length) return

    const mode = modeSelect.value
    clearElement(outputList)

    try {
      context.setStatus('')
      let outputs
      if (mode === 'single') {
        outputs = [await exportSelectionAsSingle(selectedSortedPages)]
      } else if (mode === 'ranges') {
        outputs = await exportSelectionAsRanges(selectedSortedPages)
      } else {
        outputs = await exportSelectionPerPage(selectedSortedPages)
      }

      if (!outputs.length) {
        outputList.append(createParagraph('No outputs were generated from the current selection.', 'legacy-workflow__status'))
        return
      }

      outputs.forEach((output, index) => {
        outputList.append(
          createParagraph(`Output ${index + 1}: ${output.filename} (${formatBytes(output.bytes.byteLength || output.bytes.length || 0)})`, 'legacy-workflow__status'),
          output.link
        )
      })
    } catch (error) {
      context.setStatus(`Extraction failed: ${error.message || 'Unknown error'}`, 'error')
      outputList.append(createParagraph(`Extraction failed: ${error.message || 'Unknown error'}`, 'legacy-workflow__status'))
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-extract', [
    'Select pages directly in the thumbnail board or use range syntax like 1-3, 7, 10-12.',
    'Pick whether output should be one file, one file per range, or one file per page.',
    'Generate outputs and download from the single output panel.'
  ])

  return () => {
    boardController?.destroy()
    dropzone?.destroy()
    destroyLoadedPdf(loadedDocument)
    revokeOutputUrls(outputList)
  }
}
