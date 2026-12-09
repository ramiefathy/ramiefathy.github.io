import { CommandStack } from '../core/command-stack.js'
import { createPdfDocument } from '../core/pdflib-runtime.js'
import {
  clearElement,
  createEmptyState,
  createFileDropzone,
  createOutputLink,
  createParagraph,
  createThumbnailBoard,
  destroyLoadedPdf,
  downloadBytes,
  formatBytes,
  loadPdfFromFile,
  renderPreviewPage,
  revokeOutputUrls
} from './common.js'

export const id = 'organizer'
export const navLabel = 'Pages Studio'
export const label = 'Pages Studio'
export const description = 'Reorder, rotate, delete, and export updated PDFs with a live preflight summary.'

function reorderPages(order, fromPage, toPage) {
  const next = [...order]
  const fromIndex = next.indexOf(fromPage)
  const toIndex = next.indexOf(toPage)
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return next
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context
  const commandStack = new CommandStack(120)

  let loadedDocument = null
  let thumbnailBoard = null
  let dropzone = null
  let pageOrder = []
  let selectedPages = new Set()
  let previewRenderVersion = 0
  let previewRenderChain = Promise.resolve()
  const deletedPages = new Set()
  const pageRotations = new Map()

  const fileSection = createSection('Load PDF')

  const toolbarSection = createSection('Page Actions')
  const toolbar = document.createElement('div')
  toolbar.className = 'pdf-tool-toolbar'
  toolbar.innerHTML = `
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="rotate-left">Rotate ⟲</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="rotate-right">Rotate ⟳</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="move-left" title="Move selected page earlier (Alt+Left)">Move ◀</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="move-right" title="Move selected page later (Alt+Right)">Move ▶</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="delete-toggle">Delete / Restore</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="undo">Undo</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="redo">Redo</button>
    <button class="cl-btn-secondary legacy-focus-ring" type="button" data-action="reset">Reset</button>
    <span class="toolbar-spacer" aria-hidden="true"></span>
    <span class="pdf-selection-summary" id="organizer-selection-summary">0 pages selected</span>
  `
  toolbarSection.append(toolbar)

  const boardSection = createSection('Thumbnail Board')
  const thumbBoard = document.createElement('div')
  thumbBoard.className = 'pdf-thumb-board'
  thumbBoard.append(createEmptyState('No pages to show', 'Load a PDF to see page thumbnails.'))
  boardSection.append(thumbBoard)

  const inspectorSection = createSection('Inspector')
  const previewFrame = document.createElement('div')
  previewFrame.className = 'pdf-preview-frame'
  const previewEmpty = createEmptyState('No PDF loaded', 'Choose a PDF file to inspect its pages.')
  const previewCanvas = document.createElement('canvas')
  previewCanvas.width = 300
  previewCanvas.height = 420
  previewCanvas.hidden = true
  previewFrame.append(previewEmpty, previewCanvas)
  inspectorSection.append(previewFrame)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Load a PDF to view page counts and pending changes.', 'legacy-workflow__status')
  preflightSection.append(preflightText)

  const outputSection = createSection('Output')
  const outputActions = document.createElement('div')
  outputActions.className = 'legacy-workflow__actions'
  const exportButton = document.createElement('button')
  exportButton.className = 'cl-btn-primary legacy-focus-ring'
  exportButton.type = 'button'
  exportButton.textContent = 'Save Updated PDF'
  exportButton.disabled = true
  const extractSelectionButton = document.createElement('button')
  extractSelectionButton.className = 'cl-btn-secondary legacy-focus-ring'
  extractSelectionButton.type = 'button'
  extractSelectionButton.textContent = 'Extract Selection'
  extractSelectionButton.disabled = true
  outputActions.append(exportButton, extractSelectionButton)
  const outputResults = document.createElement('div')
  outputResults.className = 'pdf-output-list'
  outputResults.append(createEmptyState('No output yet', 'Load a PDF and run the tool to generate output.'))
  outputSection.append(outputActions, outputResults)

  const selectionSummary = toolbar.querySelector('#organizer-selection-summary')

  const refreshSummary = () => {
    selectionSummary.textContent = `${selectedPages.size} page${selectedPages.size === 1 ? '' : 's'} selected`

    if (!loadedDocument) {
      preflightText.textContent = 'Load a PDF to view page counts and pending changes.'
      exportButton.disabled = true
      extractSelectionButton.disabled = true
      return
    }

    const removedCount = deletedPages.size
    const rotatedCount = Array.from(pageRotations.values()).filter((rotation) => rotation % 360 !== 0).length
    const remaining = pageOrder.filter((page) => !deletedPages.has(page)).length
    preflightText.textContent = `Pages: ${loadedDocument.pageCount}. Reordered: ${pageOrder.some((page, index) => page !== index + 1) ? 'yes' : 'no'}. Rotations: ${rotatedCount}. Removed: ${removedCount}. Final pages: ${remaining}.`
    exportButton.disabled = remaining === 0
    extractSelectionButton.disabled = selectedPages.size === 0
  }

  const refreshBoardState = () => {
    if (thumbnailBoard) {
      thumbnailBoard.refreshState()
      thumbnailBoard.updateOrder(pageOrder)
    }
    refreshSummary()
  }

  const renderPreviewForPage = async (pageNumber, renderToken) => {
    if (!loadedDocument || !pageNumber) return
    await renderPreviewPage(loadedDocument.pdfJsDoc, pageNumber, previewCanvas)
    if (renderToken !== previewRenderVersion) return
    const rotation = pageRotations.get(pageNumber) || 0
    previewCanvas.style.transform = `rotate(${rotation}deg)`
    previewCanvas.style.transformOrigin = 'center center'
  }

  const schedulePreviewForPage = (pageNumber) => {
    if (!pageNumber) return previewRenderChain
    const renderToken = ++previewRenderVersion
    previewRenderChain = previewRenderChain
      .then(async () => {
        if (renderToken !== previewRenderVersion) return
        await renderPreviewForPage(pageNumber, renderToken)
      })
      .catch((error) => {
        const message = String(error?.message || error)
        if (message.includes('Cannot use the same canvas during multiple render() operations')) {
          return
        }
        console.error(error)
      })
    return previewRenderChain
  }

  const refreshActivePreview = async () => {
    const firstSelected = Array.from(selectedPages)[0] ?? pageOrder[0]
    if (firstSelected) {
      await schedulePreviewForPage(firstSelected)
    }
  }

  const applyRotation = async (deltaDegrees) => {
    if (!selectedPages.size) return
    const targetPages = Array.from(selectedPages)
    const before = targetPages.map((page) => [page, pageRotations.get(page) || 0])

    await commandStack.execute({
      do: async () => {
        targetPages.forEach((page) => {
          const current = pageRotations.get(page) || 0
          pageRotations.set(page, ((current + deltaDegrees) % 360 + 360) % 360)
        })
        refreshBoardState()
      },
      undo: async () => {
        before.forEach(([page, rotation]) => {
          if (rotation === 0) pageRotations.delete(page)
          else pageRotations.set(page, rotation)
        })
        refreshBoardState()
      }
    })

    const firstPage = targetPages[0]
    if (firstPage) {
      await schedulePreviewForPage(firstPage)
    }
  }

  const moveSelectedPage = async (delta) => {
    if (selectedPages.size !== 1 || !thumbnailBoard) return
    const targetPage = Array.from(selectedPages)[0]
    const currentIndex = pageOrder.indexOf(targetPage)
    const nextIndex = Math.min(pageOrder.length - 1, Math.max(0, currentIndex + delta))
    if (currentIndex < 0 || nextIndex === currentIndex) return
    const destinationPage = pageOrder[nextIndex]
    const previousOrder = [...pageOrder]
    const nextOrder = reorderPages(previousOrder, targetPage, destinationPage)
    await commandStack.execute({
      do: async () => {
        pageOrder = nextOrder
        thumbnailBoard.updateOrder(pageOrder)
        refreshSummary()
      },
      undo: async () => {
        pageOrder = previousOrder
        thumbnailBoard.updateOrder(pageOrder)
        refreshSummary()
      }
    })
  }

  const toggleDeleteSelection = async () => {
    if (!selectedPages.size) return
    const targetPages = Array.from(selectedPages)
    const before = targetPages.map((page) => deletedPages.has(page))

    await commandStack.execute({
      do: async () => {
        targetPages.forEach((page, index) => {
          if (before[index]) {
            deletedPages.delete(page)
          } else {
            deletedPages.add(page)
          }
        })
        refreshBoardState()
      },
      undo: async () => {
        targetPages.forEach((page, index) => {
          if (before[index]) deletedPages.add(page)
          else deletedPages.delete(page)
        })
        refreshBoardState()
      }
    })
  }

  toolbar.addEventListener('click', async (event) => {
    const target = event.target.closest('button[data-action]')
    if (!target) return
    const action = target.dataset.action

    if (action === 'rotate-left') await applyRotation(-90)
    if (action === 'rotate-right') await applyRotation(90)
    if (action === 'move-left') await moveSelectedPage(-1)
    if (action === 'move-right') await moveSelectedPage(1)
    if (action === 'delete-toggle') await toggleDeleteSelection()
    if (action === 'undo') {
      await commandStack.undo()
      refreshBoardState()
      await refreshActivePreview()
    }
    if (action === 'redo') {
      await commandStack.redo()
      refreshBoardState()
      await refreshActivePreview()
    }
    if (action === 'reset') {
      pageOrder = Array.from({ length: loadedDocument?.pageCount || 0 }, (_, index) => index + 1)
      deletedPages.clear()
      pageRotations.clear()
      commandStack.clear()
      refreshBoardState()
      await refreshActivePreview()
    }
  })

  const handleLoadFiles = async (files) => {
    const file = files[0]
    if (!file) return

    try {
      context.setStatus('')
      const nextDocument = await loadPdfFromFile(file)
      destroyLoadedPdf(loadedDocument)
      loadedDocument = nextDocument

      dropzone.setStatus(file.name)
      clearElement(outputResults)
      outputResults.append(createEmptyState('No output yet', 'Run the tool to generate an updated PDF.'))

      previewEmpty.remove()
      previewCanvas.hidden = false
      pageOrder = Array.from({ length: loadedDocument.pageCount }, (_, index) => index + 1)
      selectedPages = new Set()
      deletedPages.clear()
      pageRotations.clear()
      commandStack.clear()

      if (thumbnailBoard) {
        thumbnailBoard.destroy()
      }

      thumbnailBoard = createThumbnailBoard({
        board: thumbBoard,
        pdfJsDoc: loadedDocument.pdfJsDoc,
        pages: pageOrder,
        selectedPages,
        onSelectionChange(nextSelectedPages) {
          selectedPages = new Set(nextSelectedPages)
          refreshSummary()
          const focusPage = nextSelectedPages[0]
          if (focusPage) {
            schedulePreviewForPage(focusPage)
          }
        },
        onOrderChange(fromPage, toPage) {
          const previousOrder = [...pageOrder]
          const nextOrder = reorderPages(previousOrder, fromPage, toPage)
          commandStack.execute({
            do: async () => {
              pageOrder = nextOrder
              thumbnailBoard.updateOrder(pageOrder)
              refreshSummary()
            },
            undo: async () => {
              pageOrder = previousOrder
              thumbnailBoard.updateOrder(pageOrder)
              refreshSummary()
            }
          }).catch((error) => console.error(error))
        },
        getStateForPage(pageNumber) {
          return {
            rotation: pageRotations.get(pageNumber) || 0,
            deleted: deletedPages.has(pageNumber)
          }
        }
      })

      selectedPages = new Set([1])
      thumbnailBoard.selectPages([1])
      await schedulePreviewForPage(1)
      refreshSummary()
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or encrypted PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'organizer-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'organizer-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  fileSection.append(dropzone.wrapper)

  primaryPanel.append(fileSection, toolbarSection, boardSection)
  secondaryPanel.append(inspectorSection, preflightSection, outputSection)

  const exportUpdatedPdf = async (pagesToExport, filename) => {
    if (!loadedDocument) return
    const { degrees } = PDFLib
    const sourcePdf = loadedDocument.pdfLibDoc
    const outputPdf = await createPdfDocument()

    const pageIndexes = pagesToExport.map((pageNumber) => pageNumber - 1)
    const copiedPages = await outputPdf.copyPages(sourcePdf, pageIndexes)

    copiedPages.forEach((page, index) => {
      const sourcePageNumber = pagesToExport[index]
      const deltaRotation = pageRotations.get(sourcePageNumber) || 0
      if (deltaRotation) {
        const existingAngle = page.getRotation()?.angle || 0
        page.setRotation(degrees(((existingAngle + deltaRotation) % 360 + 360) % 360))
      }
      outputPdf.addPage(page)
    })

    const bytes = await outputPdf.save()
    downloadBytes(bytes, filename)
    clearElement(outputResults)
    const outputLink = createOutputLink(filename, bytes, outputResults)

    outputResults.append(
      createParagraph(`Generated ${filename} (${formatBytes(bytes.byteLength || bytes.length || 0)}).`, 'legacy-workflow__status'),
      outputLink
    )
  }

  exportButton.addEventListener('click', async () => {
    if (!loadedDocument) return
    try {
      context.setStatus('')
      const finalPages = pageOrder.filter((page) => !deletedPages.has(page))
      await exportUpdatedPdf(finalPages, `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_organized.pdf`)
    } catch (error) {
      console.error(error)
      context.setStatus(`Export failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  extractSelectionButton.addEventListener('click', async () => {
    if (!loadedDocument || selectedPages.size === 0) return
    try {
      context.setStatus('')
      const selection = pageOrder.filter((page) => selectedPages.has(page) && !deletedPages.has(page))
      if (!selection.length) return
      await exportUpdatedPdf(selection, `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_selection.pdf`)
    } catch (error) {
      console.error(error)
      context.setStatus(`Extract selection failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  const handleKeyDown = async (event) => {
    if (!loadedDocument) return
    if (event.key === 'Escape') {
      selectedPages.clear()
      thumbnailBoard?.selectPages([])
      return
    }

    if (event.key.toLowerCase() === 'r') {
      event.preventDefault()
      await applyRotation(90)
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      await toggleDeleteSelection()
    }
  }

  document.addEventListener('keydown', handleKeyDown)

  window.LegacyGuidance?.maybeShow('pdf-studio-organizer', [
    'Load a PDF and select one or more pages in the thumbnail board.',
    'Use toolbar actions, drag-and-drop, or Alt+Arrow keys to rotate, delete, or reorder pages.',
    'Review preflight counts and export your updated PDF.'
  ])

  return () => {
    thumbnailBoard?.destroy()
    dropzone?.destroy()
    destroyLoadedPdf(loadedDocument)
    revokeOutputUrls(outputResults)
    document.removeEventListener('keydown', handleKeyDown)
  }
}
