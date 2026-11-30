import { ThumbnailVirtualizer } from '../core/thumbnail-virtualizer.js'
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../core/pdfjs-runtime.js'
import { loadPdfLibDocument } from '../core/pdflib-runtime.js'

const DEFAULT_THUMB_SCALE = 0.28
const DEFAULT_PREVIEW_SCALE = 1.05

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const value = bytes / (1024 ** index)
  return `${value.toFixed(index === 0 ? 0 : 2)} ${units[index]}`
}

export function createParagraph(text, className = 'legacy-workflow__status') {
  const paragraph = document.createElement('p')
  paragraph.className = className
  paragraph.textContent = text
  return paragraph
}

export function createEmptyState(title, help) {
  const root = document.createElement('div')
  root.className = 'cl-empty-state'

  const titleEl = document.createElement('p')
  titleEl.className = 'cl-empty-state__title'
  titleEl.textContent = title

  const helpEl = document.createElement('p')
  helpEl.className = 'cl-empty-state__help'
  helpEl.textContent = help

  root.append(titleEl, helpEl)
  return root
}

export function clearElement(target) {
  revokeOutputUrls(target)
  while (target.firstChild) {
    target.removeChild(target.firstChild)
  }
}

const WINANSI_REPLACEMENTS = new Map([
  ['\t', ' '],
  ['\u2014', '-'],
  ['\u2013', '-'],
  ['\u2212', '-'],
  ['\u2018', "'"],
  ['\u2019', "'"],
  ['\u201C', '"'],
  ['\u201D', '"'],
  ['\u2026', '...'],
  ['\u00A0', ' '],
  ['\u2264', '<='],
  ['\u2265', '>='],
  ['\u00B1', '+/-'],
  ['\u03BC', '\u00B5'],
  ['\u2022', '*'],
  ['\u2192', '->'],
  ['\u2190', '<-']
])

export function sanitizeWinAnsiWithReport(text, font = null) {
  const input = String(text ?? '')
  let normalized = ''
  for (const ch of input) {
    normalized += WINANSI_REPLACEMENTS.get(ch) ?? ch
  }

  let safe = ''
  let replacedCount = 0
  if (font && typeof font.encodeText === 'function') {
    for (const ch of normalized) {
      if (ch === '\n' || ch === '\r') {
        safe += ch
        continue
      }
      try {
        font.encodeText(ch)
        safe += ch
      } catch {
        safe += '?'
        replacedCount += 1
      }
    }
    return { text: safe, replacedCount }
  }

  for (const ch of normalized) {
    if (/^[\x09\x0A\x0D\x20-\x7E\xA0-\xFF]$/u.test(ch)) {
      safe += ch
    } else {
      safe += '?'
      replacedCount += 1
    }
  }
  return { text: safe, replacedCount }
}

export function toWinAnsiSafeText(text, font = null) {
  return sanitizeWinAnsiWithReport(text, font).text
}

export function formatWinAnsiWarning(replacedCount) {
  return `${replacedCount} unsupported character(s) were replaced with "?" because standard PDF fonts only support Latin/WinAnsi encoding.`
}

export function formatLocalIsoDate(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function destroyLoadedPdf(loadedDocument) {
  try {
    loadedDocument?.pdfJsDoc?.destroy?.()
  } catch (error) {
    console.warn('Failed to destroy pdfJsDoc', error)
  }
}

export function downloadBytes(bytes, filename, mimeType = 'application/pdf') {
  const blob = new Blob([bytes], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return { blob, filename }
}

const OUTPUT_URLS_BY_CONTAINER = new WeakMap()

export function revokeOutputUrls(container) {
  if (!container) return
  const urls = OUTPUT_URLS_BY_CONTAINER.get(container)
  if (!urls) return
  urls.forEach((url) => URL.revokeObjectURL(url))
  urls.clear()
}

export function createFileDropzone({
  id,
  accept = '.pdf',
  multiple = false,
  buttonLabel = 'Choose PDF file',
  statusId,
  statusText = 'No file selected',
  iconType = 'upload',
  onFiles
}) {
  const wrapper = document.createElement('div')
  wrapper.className = 'cl-file-input'

  const input = document.createElement('input')
  input.type = 'file'
  input.id = id
  input.accept = accept
  if (multiple) input.multiple = true

  const label = document.createElement('label')
  label.htmlFor = id
  label.className = 'cl-file-input__trigger legacy-focus-ring'
  const svgMarkup = iconType === 'image'
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>'
  label.innerHTML = svgMarkup
  const labelText = document.createElement('span')
  labelText.className = 'cl-file-input__label'
  labelText.textContent = buttonLabel
  label.append(labelText)

  const statusEl = document.createElement('span')
  statusEl.className = 'cl-file-input__status'
  if (statusId) statusEl.id = statusId
  statusEl.textContent = statusText

  wrapper.append(input, label, statusEl)

  const dispatchFiles = (files) => {
    const list = Array.from(files || [])
    if (!list.length || typeof onFiles !== 'function') return
    onFiles(list)
  }

  input.addEventListener('change', () => {
    dispatchFiles(input.files)
  })

  const onDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
    wrapper.classList.add('is-dragover')
  }

  const onDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!wrapper.contains(event.relatedTarget)) {
      wrapper.classList.remove('is-dragover')
    }
  }

  const onDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    wrapper.classList.remove('is-dragover')
    const dropped = Array.from(event.dataTransfer?.files || [])
    if (!dropped.length) return
    dispatchFiles(multiple ? dropped : [dropped[0]])
  }

  wrapper.addEventListener('dragenter', onDragOver)
  wrapper.addEventListener('dragover', onDragOver)
  wrapper.addEventListener('dragleave', onDragLeave)
  wrapper.addEventListener('drop', onDrop)

  return {
    wrapper,
    input,
    statusEl,
    setStatus(text) {
      statusEl.textContent = text
    },
    destroy() {
      wrapper.removeEventListener('dragenter', onDragOver)
      wrapper.removeEventListener('dragover', onDragOver)
      wrapper.removeEventListener('dragleave', onDragLeave)
      wrapper.removeEventListener('drop', onDrop)
    }
  }
}

export async function loadPdfFromFile(file) {
  const arrayBuffer = await file.arrayBuffer()
  const [pdfJsDoc, pdfLibDoc] = await Promise.all([
    loadPdfJsDocument(arrayBuffer),
    loadPdfLibDocument(arrayBuffer)
  ])

  return {
    file,
    arrayBuffer,
    pdfJsDoc,
    pdfLibDoc,
    pageCount: pdfJsDoc.numPages
  }
}

export async function renderPreviewPage(pdfJsDoc, pageNumber, targetCanvas, scale = DEFAULT_PREVIEW_SCALE) {
  await renderPdfPageToCanvas(pdfJsDoc, pageNumber, targetCanvas, { scale })
}

function buildTileMeta(pageNumber, getStateForPage) {
  const state = getStateForPage ? getStateForPage(pageNumber) : {}
  const chips = []
  if (state.rotation) {
    chips.push({ tone: 'info', text: `Rotated ${state.rotation}°` })
  }
  if (state.deleted) {
    chips.push({ tone: 'danger', text: 'Will be removed' })
  }
  return chips
}

function updateTilePresentation(tile, pageNumber, selectedPages, getStateForPage) {
  const pageState = getStateForPage ? getStateForPage(pageNumber) : {}
  const isSelected = selectedPages.has(pageNumber)
  tile.classList.toggle('is-selected', isSelected)
  tile.setAttribute('aria-selected', String(isSelected))
  tile.classList.toggle('is-deleted', Boolean(pageState.deleted))

  const chipsContainer = tile.querySelector('.pdf-thumb-chips')
  clearElement(chipsContainer)
  const chips = buildTileMeta(pageNumber, getStateForPage)
  chips.forEach((chip) => {
    const badge = document.createElement('span')
    badge.className = 'pdf-thumb-chip'
    badge.dataset.tone = chip.tone
    badge.textContent = chip.text
    chipsContainer.append(badge)
  })
}

export function createThumbnailBoard({
  board,
  pdfJsDoc,
  pages,
  selectedPages,
  onSelectionChange,
  onOrderChange,
  getStateForPage
}) {
  clearElement(board)
  board.setAttribute('role', 'listbox')
  board.setAttribute('aria-multiselectable', 'true')
  const selected = selectedPages || new Set()
  let anchorPage = null

  const tileByPage = new Map()
  const virtualizer = new ThumbnailVirtualizer({
    container: board,
    async onRender(element, payload, signal) {
      if (signal.aborted) return
      const canvas = element.querySelector('canvas')
      if (!canvas || canvas.dataset.rendered === 'true') return
      await renderPdfPageToCanvas(pdfJsDoc, payload.pageNumber, canvas, { scale: DEFAULT_THUMB_SCALE })
      if (!signal.aborted) {
        canvas.dataset.rendered = 'true'
      }
    }
  })

  const emitSelection = () => {
    if (typeof onSelectionChange === 'function') {
      onSelectionChange(Array.from(selected).sort((first, second) => first - second))
    }
  }

  const getOrderedPagesFromDom = () =>
    Array.from(board.querySelectorAll('.pdf-thumb-tile'))
      .map((element) => Number.parseInt((element).dataset.page || '', 10))
      .filter((pageNumber) => Number.isFinite(pageNumber))

  const applySingleSelection = (pageNumber) => {
    selected.clear()
    selected.add(pageNumber)
    anchorPage = pageNumber
    tileByPage.forEach((tile, key) => updateTilePresentation(tile, key, selected, getStateForPage))
    emitSelection()
  }

  const moveSelection = (delta) => {
    const orderedPages = getOrderedPagesFromDom()
    if (!orderedPages.length) return

    const sortedSelection = Array.from(selected).sort((first, second) => first - second)
    const currentPage = anchorPage ?? sortedSelection[0] ?? orderedPages[0]
    const currentIndex = Math.max(0, orderedPages.indexOf(currentPage))
    const nextIndex = Math.min(orderedPages.length - 1, Math.max(0, currentIndex + delta))
    const nextPage = orderedPages[nextIndex]
    if (!Number.isFinite(nextPage)) return

    applySingleSelection(nextPage)
    tileByPage.get(nextPage)?.focus()
  }

  const movePageByDelta = (pageNumber, delta) => {
    if (typeof onOrderChange !== 'function') return
    const orderedPages = getOrderedPagesFromDom()
    const currentIndex = orderedPages.indexOf(pageNumber)
    if (currentIndex < 0) return
    const targetIndex = Math.min(orderedPages.length - 1, Math.max(0, currentIndex + delta))
    const targetPage = orderedPages[targetIndex]
    if (!Number.isFinite(targetPage) || targetPage === pageNumber) return
    onOrderChange(pageNumber, targetPage)
    requestAnimationFrame(() => tileByPage.get(pageNumber)?.focus())
  }

  const handleTileClick = (event, pageNumber) => {
    if (event.shiftKey && anchorPage !== null) {
      const orderedPages = getOrderedPagesFromDom()
      const anchorIdx = orderedPages.indexOf(anchorPage)
      const targetIdx = orderedPages.indexOf(pageNumber)
      selected.clear()
      if (anchorIdx >= 0 && targetIdx >= 0) {
        const start = Math.min(anchorIdx, targetIdx)
        const end = Math.max(anchorIdx, targetIdx)
        for (let i = start; i <= end; i += 1) {
          selected.add(orderedPages[i])
        }
      } else {
        selected.add(pageNumber)
      }
    } else if (event.metaKey || event.ctrlKey) {
      if (selected.has(pageNumber)) {
        selected.delete(pageNumber)
      } else {
        selected.add(pageNumber)
      }
      anchorPage = pageNumber
    } else {
      selected.clear()
      selected.add(pageNumber)
      anchorPage = pageNumber
    }

    tileByPage.forEach((tile, key) => updateTilePresentation(tile, key, selected, getStateForPage))
    emitSelection()
  }

  const dragState = { fromPage: null }

  pages.forEach((pageNumber) => {
    const tile = document.createElement('article')
    tile.className = 'pdf-thumb-tile legacy-focus-ring'
    tile.setAttribute('role', 'option')
    tile.setAttribute('aria-selected', 'false')
    tile.setAttribute('aria-label', `Page ${pageNumber}`)
    tile.tabIndex = 0
    tile.draggable = true
    tile.dataset.page = String(pageNumber)

    const thumbCanvas = document.createElement('canvas')
    thumbCanvas.setAttribute('aria-hidden', 'true')
    const metaDiv = document.createElement('div')
    metaDiv.className = 'pdf-thumb-meta'
    const pageSpan = document.createElement('span')
    pageSpan.textContent = `Page ${pageNumber}`
    metaDiv.append(pageSpan)
    const chipsDiv = document.createElement('div')
    chipsDiv.className = 'pdf-thumb-chips'
    tile.append(thumbCanvas, metaDiv, chipsDiv)

    tile.addEventListener('click', (event) => handleTileClick(event, pageNumber))
    tile.addEventListener('keydown', (event) => {
      if (event.altKey && (event.key === 'ArrowRight' || event.key === 'ArrowDown')) {
        event.preventDefault()
        movePageByDelta(pageNumber, 1)
        return
      }
      if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowUp')) {
        event.preventDefault()
        movePageByDelta(pageNumber, -1)
        return
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault()
        moveSelection(1)
        return
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault()
        moveSelection(-1)
        return
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handleTileClick(event, pageNumber)
      }
    })

    tile.addEventListener('dragstart', (event) => {
      dragState.fromPage = pageNumber
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(pageNumber))
    })

    tile.addEventListener('dragover', (event) => {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
    })

    tile.addEventListener('drop', (event) => {
      event.preventDefault()
      const fromPage = dragState.fromPage
      const toPage = pageNumber
      if (!fromPage || fromPage === toPage) return
      if (typeof onOrderChange === 'function') {
        onOrderChange(fromPage, toPage)
      }
    })

    board.append(tile)
    tileByPage.set(pageNumber, tile)
    updateTilePresentation(tile, pageNumber, selected, getStateForPage)
    virtualizer.register(tile, `thumb-${pageNumber}`, { pageNumber })
  })

  return {
    virtualizer,
    refreshState() {
      tileByPage.forEach((tile, pageNumber) => updateTilePresentation(tile, pageNumber, selected, getStateForPage))
    },
    updateOrder(newPages) {
      newPages.forEach((pageNumber) => {
        const tile = tileByPage.get(pageNumber)
        if (tile) board.append(tile)
      })
    },
    getSelectedPages() {
      return Array.from(selected).sort((first, second) => first - second)
    },
    selectPages(pagesToSelect) {
      selected.clear()
      pagesToSelect.forEach((pageNumber) => selected.add(pageNumber))
      anchorPage = pagesToSelect.length ? pagesToSelect[0] : null
      this.refreshState()
      emitSelection()
    },
    destroy() {
      virtualizer.unregisterAll()
      tileByPage.clear()
    }
  }
}

export function createOutputLink(filename, bytes, container = null) {
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  if (container) {
    let urls = OUTPUT_URLS_BY_CONTAINER.get(container)
    if (!urls) {
      urls = new Set()
      OUTPUT_URLS_BY_CONTAINER.set(container, urls)
    }
    urls.add(url)
  }
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.className = 'legacy-btn legacy-btn--secondary legacy-focus-ring'
  link.textContent = `Download ${filename}`
  return link
}
