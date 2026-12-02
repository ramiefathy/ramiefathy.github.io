import { createPdfDocument } from '../core/pdflib-runtime.js'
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
  revokeOutputUrls,
  sanitizeWinAnsiWithReport
} from './common.js'

export const id = 'assemble'
export const navLabel = 'Packet Assembler'
export const label = 'Packet Assembler'
export const description = 'Merge multiple PDFs, insert separator pages, and optionally prepend a generated table of contents.'

let blockIdCounter = 0
function nextBlockId() {
  blockIdCounter += 1
  return `block-${blockIdCounter}`
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  const blocks = []
  const warnings = []
  let dropzone = null

  const loadSection = createSection('Add PDFs')

  const actionRow = document.createElement('div')
  actionRow.className = 'legacy-workflow__actions'
  const addSeparatorButton = document.createElement('button')
  addSeparatorButton.type = 'button'
  addSeparatorButton.className = 'cl-btn-secondary legacy-focus-ring'
  addSeparatorButton.textContent = '+ Insert separator page'
  const tocLabel = document.createElement('label')
  tocLabel.className = 'legacy-workflow__status'
  const includeToc = document.createElement('input')
  includeToc.type = 'checkbox'
  includeToc.id = 'assembler-include-toc'
  tocLabel.append(includeToc, document.createTextNode(' Add table of contents page'))
  actionRow.append(addSeparatorButton, tocLabel)

  const listSection = createSection('Assembly List')
  const assemblyList = document.createElement('div')
  assemblyList.className = 'pdf-form-grid'
  assemblyList.append(createEmptyState('No items in packet', 'Add PDFs or insert separator pages to build the assembly list.'))
  listSection.append(assemblyList)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Add PDFs to build your packet sequence.', 'legacy-workflow__status')
  const warningList = document.createElement('ul')
  warningList.className = 'pdf-warnings'
  preflightSection.append(preflightText, warningList)

  const outputSection = createSection('Output')
  const assembleButton = document.createElement('button')
  assembleButton.type = 'button'
  assembleButton.className = 'cl-btn-primary legacy-focus-ring'
  assembleButton.textContent = 'Assemble packet'
  assembleButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Add PDFs and assemble a packet to download output.'))
  outputSection.append(assembleButton, outputList)

  const refreshPreflight = () => {
    const pdfBlocks = blocks.filter((block) => block.type === 'pdf')
    const separatorCount = blocks.filter((block) => block.type === 'separator').length
    const totalPages = pdfBlocks.reduce((sum, block) => sum + (block.pageCount || 0), 0) + separatorCount + (includeToc.checked ? 1 : 0)
    preflightText.textContent = `Blocks: ${blocks.length}. PDFs: ${pdfBlocks.length}. Separators: ${separatorCount}. Estimated pages: ${totalPages}.`
    assembleButton.disabled = pdfBlocks.length === 0

    clearElement(warningList)
    warnings.forEach((warning) => {
      const item = document.createElement('li')
      item.textContent = warning
      warningList.append(item)
    })
  }

  const moveBlock = (index, delta) => {
    const targetIndex = index + delta
    if (targetIndex < 0 || targetIndex >= blocks.length) return
    const [moved] = blocks.splice(index, 1)
    blocks.splice(targetIndex, 0, moved)
    renderBlocks()
    refreshPreflight()
  }

  const renderBlocks = () => {
    clearElement(assemblyList)

    if (!blocks.length) {
      assemblyList.append(createEmptyState('No items in packet', 'Add PDFs or insert separator pages to build the assembly list.'))
      return
    }

    blocks.forEach((block, index) => {
      const card = document.createElement('article')
      card.className = 'cl-card'
      card.draggable = true
      card.dataset.blockId = block.id

      const heading = document.createElement('h3')
      heading.style.margin = '0 0 0.5rem 0'
      heading.style.fontSize = '1rem'

      if (block.type === 'pdf') {
        heading.textContent = `${index + 1}. ${block.file.name}`
        const meta = document.createElement('p')
        meta.className = 'legacy-workflow__status'
        meta.textContent = `PDF block · ${block.pageCount} pages`
        card.append(heading, meta)
      } else {
        heading.textContent = `${index + 1}. Separator page`
        const titleInput = document.createElement('input')
        titleInput.type = 'text'
        titleInput.className = 'legacy-workflow__input'
        titleInput.placeholder = 'Separator title'
        titleInput.setAttribute('aria-label', `Separator ${index + 1} title`)
        titleInput.value = block.title
        titleInput.addEventListener('input', (event) => {
          block.title = event.target.value
        })
        card.append(heading, titleInput)
      }

      const buttons = document.createElement('div')
      buttons.className = 'legacy-workflow__actions'

      const moveUpButton = document.createElement('button')
      moveUpButton.type = 'button'
      moveUpButton.className = 'cl-btn-secondary legacy-focus-ring'
      moveUpButton.textContent = 'Move up'
      moveUpButton.disabled = index === 0
      moveUpButton.addEventListener('click', () => moveBlock(index, -1))

      const moveDownButton = document.createElement('button')
      moveDownButton.type = 'button'
      moveDownButton.className = 'cl-btn-secondary legacy-focus-ring'
      moveDownButton.textContent = 'Move down'
      moveDownButton.disabled = index === blocks.length - 1
      moveDownButton.addEventListener('click', () => moveBlock(index, 1))

      const removeButton = document.createElement('button')
      removeButton.type = 'button'
      removeButton.className = 'cl-btn-secondary legacy-focus-ring'
      removeButton.textContent = 'Remove'
      removeButton.addEventListener('click', () => {
        const targetIndex = blocks.findIndex((entry) => entry.id === block.id)
        if (targetIndex >= 0) {
          blocks.splice(targetIndex, 1)
          renderBlocks()
          refreshPreflight()
        }
      })
      buttons.append(moveUpButton, moveDownButton, removeButton)
      card.append(buttons)

      card.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('text/plain', block.id)
      })
      card.addEventListener('dragover', (event) => event.preventDefault())
      card.addEventListener('drop', (event) => {
        event.preventDefault()
        const sourceId = event.dataTransfer.getData('text/plain')
        if (!sourceId || sourceId === block.id) return
        const sourceIndex = blocks.findIndex((entry) => entry.id === sourceId)
        const targetIndex = blocks.findIndex((entry) => entry.id === block.id)
        if (sourceIndex < 0 || targetIndex < 0) return
        const [moved] = blocks.splice(sourceIndex, 1)
        blocks.splice(targetIndex, 0, moved)
        renderBlocks()
      })

      assemblyList.append(card)
    })
  }

  const handleLoadFiles = async (files) => {
    if (!files.length) return

    context.setStatus('')
    warnings.length = 0
    clearElement(outputList)
    outputList.append(createEmptyState('No output yet', 'Assemble packet to generate a downloadable PDF.'))
    for (const file of files) {
      let loaded = null
      try {
        loaded = await loadPdfFromFile(file)
        blocks.push({
          id: nextBlockId(),
          type: 'pdf',
          file,
          pdfLibDoc: loaded.pdfLibDoc,
          pageCount: loaded.pageCount
        })
      } catch (error) {
        warnings.push(`${file.name}: could not be loaded (${error.message || 'unknown error'}).`)
      } finally {
        destroyLoadedPdf(loaded)
      }
    }

    dropzone.setStatus(`${blocks.filter((block) => block.type === 'pdf').length} PDF block(s) ready`)
    if (warnings.length) {
      context.setStatus(warnings[0], 'error')
    }
    renderBlocks()
    refreshPreflight()
  }

  dropzone = createFileDropzone({
    id: 'assembler-file-input',
    accept: '.pdf',
    multiple: true,
    buttonLabel: 'Choose PDF files',
    statusId: 'assembler-file-status',
    statusText: 'No files selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, actionRow, listSection)
  secondaryPanel.append(preflightSection, outputSection)

  addSeparatorButton.addEventListener('click', () => {
    blocks.push({ id: nextBlockId(), type: 'separator', title: 'Section Divider' })
    renderBlocks()
    refreshPreflight()
  })

  includeToc.addEventListener('change', refreshPreflight)

  const buildToc = async (pdfDocument, entries) => {
    const tocPage = pdfDocument.addPage([612, 792])
    const { StandardFonts, rgb } = PDFLib
    const headingFont = await pdfDocument.embedFont(StandardFonts.HelveticaBold)
    const bodyFont = await pdfDocument.embedFont(StandardFonts.Helvetica)

    tocPage.drawText('Table of Contents', {
      x: 72,
      y: 730,
      size: 24,
      font: headingFont,
      color: rgb(0.07, 0.25, 0.24)
    })

    let cursorY = 690
    let replacedInToc = 0
    entries.forEach((entry) => {
      if (cursorY < 60) return
      const { text: safeTitle, replacedCount } = sanitizeWinAnsiWithReport(entry.title, bodyFont)
      replacedInToc += replacedCount
      const text = `${safeTitle} ................................ ${entry.startPage}`
      tocPage.drawText(text, {
        x: 72,
        y: cursorY,
        size: 11,
        font: bodyFont,
        color: rgb(0.2, 0.24, 0.3)
      })
      cursorY -= 18
    })
    return replacedInToc
  }

  assembleButton.addEventListener('click', async () => {
    const pdfBlocks = blocks.filter((block) => block.type === 'pdf')
    if (!pdfBlocks.length) return

    try {
      context.setStatus('')
      const outputPdf = await createPdfDocument()
      const tocEntries = []
      let totalReplaced = 0

      let pageCursor = includeToc.checked ? 2 : 1
      blocks.forEach((block) => {
        if (block.type === 'separator') {
          tocEntries.push({ title: block.title || 'Divider', startPage: pageCursor })
          pageCursor += 1
        } else {
          tocEntries.push({ title: block.file.name, startPage: pageCursor })
          pageCursor += block.pageCount
        }
      })

      if (includeToc.checked) {
        totalReplaced += await buildToc(outputPdf, tocEntries)
      }

      const { StandardFonts, rgb } = PDFLib
      const separatorFont = await outputPdf.embedFont(StandardFonts.HelveticaBold)

      for (const block of blocks) {
        if (block.type === 'separator') {
          const page = outputPdf.addPage([612, 792])
          const { text: title, replacedCount } = sanitizeWinAnsiWithReport(block.title || 'Divider', separatorFont)
          totalReplaced += replacedCount
          const size = 28
          const textWidth = separatorFont.widthOfTextAtSize(title, size)
          page.drawText(title, {
            x: Math.max(36, (612 - textWidth) / 2),
            y: 396,
            size,
            font: separatorFont,
            color: rgb(0.12, 0.25, 0.27)
          })
          continue
        }

        const pageIndexes = Array.from({ length: block.pageCount }, (_, index) => index)
        const copiedPages = await outputPdf.copyPages(block.pdfLibDoc, pageIndexes)
        copiedPages.forEach((page) => outputPdf.addPage(page))
      }

      const bytes = await outputPdf.save()
      const filename = `assembled_packet_${new Date().toISOString().slice(0, 10)}.pdf`

      clearElement(outputList)
      if (totalReplaced > 0) {
        const warningText = formatWinAnsiWarning(totalReplaced)
        context.setStatus(warningText, 'warning')
        outputList.append(createParagraph(`Warning: ${warningText}`, 'pdf-warning-note legacy-workflow__status'))
      }
      outputList.append(
        createParagraph(`Packet assembled (${formatBytes(bytes.byteLength || bytes.length || 0)}).`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )
    } catch (error) {
      console.error(error)
      context.setStatus(`Packet assembly failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-assemble', [
    'Add PDFs and optional separator pages in the assembly list.',
    'Drag or use Move up/down to match your final packet sequence.',
    'Optionally add a table of contents, then assemble and download.'
  ])

  return () => {
    dropzone?.destroy()
    revokeOutputUrls(outputList)
  }
}
