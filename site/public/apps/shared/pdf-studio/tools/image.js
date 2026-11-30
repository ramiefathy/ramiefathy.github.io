import { createPdfDocument } from '../core/pdflib-runtime.js'
import { readJpegExifOrientation } from '../core/exif-jpeg.js'
import {
  clearElement,
  createEmptyState,
  createFileDropzone,
  createOutputLink,
  createParagraph,
  formatBytes,
  formatLocalIsoDate,
  formatWinAnsiWarning,
  revokeOutputUrls,
  sanitizeWinAnsiWithReport,
  toWinAnsiSafeText
} from './common.js'

export const id = 'image'
export const navLabel = 'Image Packet'
export const label = 'Image Packet Builder'
export const description = 'Package clinical images into a single PDF with reorder, fit modes, captions, and optional cover page.'

const PAGE_PRESETS = {
  letter: { label: 'Letter (8.5×11)', width: 612, height: 792 },
  a4: { label: 'A4', width: 595, height: 842 }
}

async function loadImageFromBlob(blob) {
  const objectUrl = URL.createObjectURL(blob)
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = (error) => {
      URL.revokeObjectURL(objectUrl)
      reject(error)
    }
    image.src = objectUrl
  })
}

function getRotateQuarterTurns(rotation) {
  return (((rotation || 0) % 360) + 360) % 360 / 90
}

async function encodeRotatedCanvasImage(item, mimeOut, outputType, quality, rotateQuarterTurns) {
  let bitmap = null
  try {
    // Modern browsers apply EXIF orientation on image/bitmap decode; apply only user rotation on top.
    const source = typeof createImageBitmap === 'function'
      ? (bitmap = await createImageBitmap(item.file, { imageOrientation: 'from-image' }))
      : (item.imageEl || await loadImageFromBlob(item.file))
    const srcWidth = source.naturalWidth || source.width
    const srcHeight = source.naturalHeight || source.height
    const targetWidth = rotateQuarterTurns % 2 === 0 ? srcWidth : srcHeight
    const targetHeight = rotateQuarterTurns % 2 === 0 ? srcHeight : srcWidth

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight
    const ctx = canvas.getContext('2d')
    ctx.save()
    if (rotateQuarterTurns === 1) {
      ctx.translate(targetWidth, 0)
      ctx.rotate(Math.PI / 2)
    } else if (rotateQuarterTurns === 2) {
      ctx.translate(targetWidth, targetHeight)
      ctx.rotate(Math.PI)
    } else if (rotateQuarterTurns === 3) {
      ctx.translate(0, targetHeight)
      ctx.rotate(-Math.PI / 2)
    }
    ctx.drawImage(source, 0, 0)
    ctx.restore()

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, mimeOut, quality))
    canvas.width = 0
    canvas.height = 0
    if (!blob) throw new Error(`Unable to encode image ${item.file.name}`)
    return {
      bytes: new Uint8Array(await blob.arrayBuffer()),
      type: outputType,
      width: targetWidth,
      height: targetHeight
    }
  } finally {
    bitmap?.close?.()
  }
}

async function normalizeImageForPdf(item) {
  const isJpeg = item.file.type === 'image/jpeg' || /\.jpe?g$/i.test(item.file.name)
  const isPng = item.file.type === 'image/png' || /\.png$/i.test(item.file.name)
  const rotateQuarterTurns = getRotateQuarterTurns(item.rotation)

  if (!isJpeg) {
    const rawBytes = new Uint8Array(await item.file.arrayBuffer())
    if (rotateQuarterTurns === 0) {
      return {
        bytes: rawBytes,
        type: isPng ? 'png' : 'jpg',
        width: item.dimensions.width,
        height: item.dimensions.height
      }
    }
    return encodeRotatedCanvasImage(
      item,
      isPng ? 'image/png' : 'image/jpeg',
      isPng ? 'png' : 'jpg',
      0.9,
      rotateQuarterTurns
    )
  }

  const fileBytes = new Uint8Array(await item.file.arrayBuffer())
  const orientation = item.exifOrientation || readJpegExifOrientation(fileBytes) || 1
  if (rotateQuarterTurns === 0 && orientation === 1) {
    return {
      bytes: fileBytes,
      type: 'jpg',
      width: item.dimensions.width,
      height: item.dimensions.height
    }
  }

  // Always re-encode when EXIF orientation != 1 or user rotated so raw sensor-order bytes are baked cleanly.
  return encodeRotatedCanvasImage(item, 'image/jpeg', 'jpg', 0.88, rotateQuarterTurns)
}

export function getPlacement(pageWidth, pageHeight, imageWidth, imageHeight, fitMode, margin) {
  const maxWidth = Math.max(1, pageWidth - margin * 2)
  const maxHeight = Math.max(1, pageHeight - margin * 2)

  const scaleFit = Math.min(maxWidth / imageWidth, maxHeight / imageHeight)
  const scaleFill = Math.max(maxWidth / imageWidth, maxHeight / imageHeight)
  const scale = fitMode === 'fill' ? scaleFill : scaleFit

  const drawWidth = imageWidth * scale
  const drawHeight = imageHeight * scale

  const x = (pageWidth - drawWidth) / 2
  const y = (pageHeight - drawHeight) / 2
  return { x, y, drawWidth, drawHeight }
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  const items = []
  let selectedIndex = -1
  let dropzone = null

  const uploadSection = createSection('Load Images')

  const settingsSection = createSection('Packet Settings')
  const settingsGrid = document.createElement('div')
  settingsGrid.className = 'pdf-form-grid columns-2'
  settingsGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="packet-page-size">Page size</label>
      <select id="packet-page-size">
        <option value="letter">Letter (8.5×11)</option>
        <option value="a4">A4</option>
        <option value="auto">Auto (match image)</option>
      </select>
    </div>
    <div class="legacy-workflow__field">
      <label for="packet-fit-mode">Fit mode</label>
      <select id="packet-fit-mode">
        <option value="fit">Fit within page</option>
        <option value="fill">Fill page (crop)</option>
      </select>
    </div>
  `
  const coverToggleLabel = document.createElement('label')
  coverToggleLabel.className = 'legacy-workflow__status'
  coverToggleLabel.innerHTML = '<input type="checkbox" id="packet-cover-toggle"> Add cover page with title and date'
  settingsSection.append(settingsGrid, coverToggleLabel)

  const boardSection = createSection('Image Board')
  const board = document.createElement('div')
  board.className = 'pdf-thumb-board'
  board.append(createEmptyState('No images loaded', 'Choose one or more images to build a PDF packet.'))
  boardSection.append(board)

  const previewSection = createSection('Preview')
  const previewFrame = document.createElement('div')
  previewFrame.className = 'pdf-preview-frame'
  const previewCanvas = document.createElement('canvas')
  previewFrame.append(previewCanvas)
  previewSection.append(previewFrame)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Add images to preview packet summary.', 'legacy-workflow__status')
  const warningList = document.createElement('ul')
  warningList.className = 'pdf-warnings'
  preflightSection.append(preflightText, warningList)

  const outputSection = createSection('Output')
  const buildButton = document.createElement('button')
  buildButton.type = 'button'
  buildButton.className = 'cl-btn-primary legacy-focus-ring'
  buildButton.textContent = 'Build PDF packet'
  buildButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load images and build a packet to generate a downloadable PDF.'))
  outputSection.append(buildButton, outputList)

  const pageSizeSelect = settingsGrid.querySelector('#packet-page-size')
  const fitModeSelect = settingsGrid.querySelector('#packet-fit-mode')
  const coverToggle = settingsSection.querySelector('#packet-cover-toggle')

  const isHeicFile = (file) => /\.heic$/i.test(file.name) || file.type === 'image/heic'

  const refreshPreflight = () => {
    if (!items.length) {
      preflightText.textContent = 'Add images to preview packet summary.'
      clearElement(warningList)
      buildButton.disabled = true
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Load images and build a packet to generate a downloadable PDF.'))
      return
    }

    const totalBytes = items.reduce((sum, item) => sum + item.file.size, 0)
    const heicCount = items.filter((item) => isHeicFile(item.file)).length
    const validCount = items.length - heicCount
    preflightText.textContent = `${items.length} image(s) queued (${validCount} supported). Estimated packet size before compression: ${formatBytes(totalBytes)}.`
    buildButton.disabled = validCount === 0

    clearElement(warningList)
    if (heicCount > 0) {
      const warningItem = document.createElement('li')
      warningItem.textContent = `${heicCount} HEIC file(s) detected. Browser support varies; unsupported files will be skipped.`
      warningList.append(warningItem)
    }
  }

  const drawPreview = async () => {
    if (selectedIndex < 0 || !items[selectedIndex]) {
      const context2d = previewCanvas.getContext('2d')
      context2d.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
      return
    }

    const item = items[selectedIndex]
    const image = item.imageEl || await loadImageFromBlob(item.file)
    item.imageEl = image

    const totalTurns = getRotateQuarterTurns(item.rotation)
    const srcWidth = image.naturalWidth || image.width
    const srcHeight = image.naturalHeight || image.height
    const effectiveWidth = totalTurns % 2 === 0 ? srcWidth : srcHeight
    const effectiveHeight = totalTurns % 2 === 0 ? srcHeight : srcWidth

    previewCanvas.width = 520
    previewCanvas.height = 680
    const context2d = previewCanvas.getContext('2d')
    context2d.fillStyle = '#ffffff'
    context2d.fillRect(0, 0, previewCanvas.width, previewCanvas.height)

    const placement = getPlacement(previewCanvas.width, previewCanvas.height, effectiveWidth, effectiveHeight, fitModeSelect.value, 24)
    const drawBaseW = totalTurns % 2 === 0 ? placement.drawWidth : placement.drawHeight
    const drawBaseH = totalTurns % 2 === 0 ? placement.drawHeight : placement.drawWidth

    context2d.save()
    context2d.translate(placement.x + placement.drawWidth / 2, placement.y + placement.drawHeight / 2)
    context2d.rotate((totalTurns * Math.PI) / 2)
    context2d.drawImage(image, -drawBaseW / 2, -drawBaseH / 2, drawBaseW, drawBaseH)
    context2d.restore()

    if (item.caption) {
      context2d.fillStyle = '#1e293b'
      context2d.font = '16px "IBM Plex Sans", sans-serif'
      context2d.fillText(toWinAnsiSafeText(item.caption), 24, previewCanvas.height - 24)
    }
  }

  const moveItem = (index, delta) => {
    const targetIndex = index + delta
    if (targetIndex < 0 || targetIndex >= items.length) return
    const [moved] = items.splice(index, 1)
    items.splice(targetIndex, 0, moved)
    selectedIndex = targetIndex
    renderBoard()
    drawPreview().catch((error) => console.error(error))
  }

  const renderBoard = () => {
    clearElement(board)
    if (!items.length) {
      board.append(createEmptyState('No images loaded', 'Choose one or more images to start building a packet.'))
      return
    }

    items.forEach((item, index) => {
      const tile = document.createElement('article')
      tile.className = 'pdf-thumb-tile legacy-focus-ring'
      if (index === selectedIndex) tile.classList.add('is-selected')
      tile.draggable = true
      tile.tabIndex = 0

      const image = document.createElement('img')
      image.src = item.url
      image.alt = item.file.name
      image.style.width = '100%'
      image.style.aspectRatio = '3 / 4'
      image.style.objectFit = 'cover'
      image.style.borderRadius = 'var(--radius)'
      image.style.border = '1px solid var(--cl-border)'
      tile.append(image)

      const meta = document.createElement('div')
      meta.className = 'pdf-thumb-meta'
      meta.textContent = `${index + 1}. ${item.file.name}`
      tile.append(meta)

      const actionRow = document.createElement('div')
      actionRow.className = 'legacy-workflow__actions'
      const rotateButton = document.createElement('button')
      rotateButton.type = 'button'
      rotateButton.className = 'cl-btn-secondary legacy-focus-ring'
      rotateButton.textContent = 'Rotate'
      rotateButton.addEventListener('click', (event) => {
        event.stopPropagation()
        item.rotation = (item.rotation + 90) % 360
        drawPreview().catch((error) => console.error(error))
      })

      const moveUpButton = document.createElement('button')
      moveUpButton.type = 'button'
      moveUpButton.className = 'cl-btn-secondary legacy-focus-ring'
      moveUpButton.textContent = 'Up'
      moveUpButton.disabled = index === 0
      moveUpButton.setAttribute('aria-label', `Move ${item.file.name} earlier`)
      moveUpButton.addEventListener('click', (event) => {
        event.stopPropagation()
        moveItem(index, -1)
      })

      const moveDownButton = document.createElement('button')
      moveDownButton.type = 'button'
      moveDownButton.className = 'cl-btn-secondary legacy-focus-ring'
      moveDownButton.textContent = 'Down'
      moveDownButton.disabled = index === items.length - 1
      moveDownButton.setAttribute('aria-label', `Move ${item.file.name} later`)
      moveDownButton.addEventListener('click', (event) => {
        event.stopPropagation()
        moveItem(index, 1)
      })

      const removeButton = document.createElement('button')
      removeButton.type = 'button'
      removeButton.className = 'cl-btn-secondary legacy-focus-ring'
      removeButton.textContent = 'Remove'
      removeButton.addEventListener('click', (event) => {
        event.stopPropagation()
        URL.revokeObjectURL(item.url)
        items.splice(index, 1)
        if (selectedIndex >= items.length) selectedIndex = items.length - 1
        renderBoard()
        refreshPreflight()
        drawPreview().catch((error) => console.error(error))
      })
      actionRow.append(rotateButton, moveUpButton, moveDownButton, removeButton)

      const captionField = document.createElement('input')
      captionField.type = 'text'
      captionField.className = 'legacy-workflow__input'
      captionField.placeholder = 'Optional caption'
      captionField.value = item.caption
      captionField.addEventListener('click', (event) => event.stopPropagation())
      captionField.addEventListener('input', () => {
        item.caption = captionField.value
        if (index === selectedIndex) {
          drawPreview().catch((error) => console.error(error))
        }
      })

      tile.append(actionRow, captionField)

      tile.addEventListener('click', () => {
        selectedIndex = index
        renderBoard()
        drawPreview().catch((error) => console.error(error))
      })

      tile.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('text/plain', String(index))
      })

      tile.addEventListener('dragover', (event) => {
        event.preventDefault()
      })

      tile.addEventListener('drop', (event) => {
        event.preventDefault()
        const fromIndex = Number.parseInt(event.dataTransfer.getData('text/plain'), 10)
        const toIndex = index
        if (Number.isNaN(fromIndex) || fromIndex === toIndex) return
        const [moved] = items.splice(fromIndex, 1)
        items.splice(toIndex, 0, moved)
        selectedIndex = toIndex
        renderBoard()
        drawPreview().catch((error) => console.error(error))
      })

      board.append(tile)
    })
  }

  const handleLoadFiles = async (selectedFiles) => {
    if (!selectedFiles.length) return

    try {
      context.setStatus('')
      items.forEach((item) => URL.revokeObjectURL(item.url))
      items.length = 0

      for (const file of selectedFiles) {
        const url = URL.createObjectURL(file)
        let imageEl = null
        let dimensions = { width: 612, height: 792 }
        let exifOrientation = 1
        try {
          imageEl = await loadImageFromBlob(file)
          dimensions = { width: imageEl.width, height: imageEl.height }
          if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) {
            const bytes = new Uint8Array(await file.arrayBuffer())
            exifOrientation = readJpegExifOrientation(bytes) || 1
          }
        } catch (err) {
          if (!isHeicFile(file)) {
            URL.revokeObjectURL(url)
            throw new Error(`Could not decode ${file.name}`)
          }
        }
        items.push({
          file,
          url,
          imageEl,
          exifOrientation,
          caption: '',
          rotation: 0,
          dimensions
        })
      }

      dropzone.setStatus(`${items.length} image(s) loaded`)
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Build the packet to generate a downloadable PDF.'))
      selectedIndex = items.length ? 0 : -1
      renderBoard()
      refreshPreflight()
      await drawPreview()
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load images')
      context.setStatus(error?.message || 'Could not load selected images.', 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'image-packet-input',
    accept: 'image/png,image/jpeg,image/heic',
    multiple: true,
    buttonLabel: 'Choose images',
    statusId: 'image-packet-status',
    statusText: 'No images selected',
    iconType: 'image',
    onFiles: handleLoadFiles
  })
  uploadSection.append(dropzone.wrapper)

  primaryPanel.append(uploadSection, settingsSection, boardSection)
  secondaryPanel.append(previewSection, preflightSection, outputSection)

  fitModeSelect.addEventListener('change', () => {
    drawPreview().catch((error) => console.error(error))
  })

  const addCoverPageIfNeeded = async (pdfDocument) => {
    if (!coverToggle.checked) return
    const coverPage = pdfDocument.addPage([612, 792])
    const { StandardFonts, rgb } = PDFLib
    const headingFont = await pdfDocument.embedFont(StandardFonts.HelveticaBold)
    const bodyFont = await pdfDocument.embedFont(StandardFonts.Helvetica)

    const title = 'Image Packet'
    const dateLabel = formatLocalIsoDate()
    coverPage.drawText(title, { x: 72, y: 700, size: 28, font: headingFont, color: rgb(0.07, 0.25, 0.24) })
    coverPage.drawText(`Generated ${dateLabel}`, { x: 72, y: 664, size: 13, font: bodyFont, color: rgb(0.2, 0.25, 0.3) })
  }

  buildButton.addEventListener('click', async () => {
    if (!items.length) return

    try {
      buildButton.disabled = true
      clearElement(outputList)
      outputList.append(createParagraph('Building PDF packet...', 'legacy-workflow__status'))
      context.setStatus('')
      const pdfDocument = await createPdfDocument()
      await addCoverPageIfNeeded(pdfDocument)
      const pageSizeMode = pageSizeSelect.value
      const fitMode = fitModeSelect.value
      const { StandardFonts, rgb } = PDFLib
      let captionFont = null
      let embeddedCount = 0
      let totalReplaced = 0

      for (let index = 0; index < items.length; index += 1) {
        const item = items[index]
        if (isHeicFile(item.file)) {
          continue
        }

        const normalized = await normalizeImageForPdf(item)
        const embedded = normalized.type === 'png'
          ? await pdfDocument.embedPng(normalized.bytes)
          : await pdfDocument.embedJpg(normalized.bytes)

        const pageSize = pageSizeMode === 'auto'
          ? { width: normalized.width, height: normalized.height }
          : PAGE_PRESETS[pageSizeMode]

        const page = pdfDocument.addPage([pageSize.width, pageSize.height])
        const placement = getPlacement(pageSize.width, pageSize.height, normalized.width, normalized.height, fitMode, 24)
        page.drawImage(embedded, {
          x: placement.x,
          y: placement.y,
          width: placement.drawWidth,
          height: placement.drawHeight
        })

        if (item.caption) {
          if (!captionFont) {
            captionFont = await pdfDocument.embedFont(StandardFonts.Helvetica)
          }
          const { text: safeCaption, replacedCount } = sanitizeWinAnsiWithReport(item.caption, captionFont)
          totalReplaced += replacedCount
          page.drawText(safeCaption, {
            x: 24,
            y: 20,
            size: 11,
            font: captionFont,
            color: rgb(0.2, 0.23, 0.28)
          })
        }
        embeddedCount += 1
      }

      if (embeddedCount === 0) {
        context.setStatus('No supported PNG or JPEG images remain to build a PDF packet.', 'error')
        return
      }

      const bytes = await pdfDocument.save()
      clearElement(outputList)

      const filename = `image_packet_${new Date().toISOString().slice(0, 10)}.pdf`
      if (totalReplaced > 0) {
        const warningText = formatWinAnsiWarning(totalReplaced)
        context.setStatus(warningText, 'warning')
        outputList.append(createParagraph(`Warning: ${warningText}`, 'pdf-warning-note legacy-workflow__status'))
      }
      outputList.append(
        createParagraph(`Generated ${filename} (${formatBytes(bytes.byteLength || bytes.length || 0)}).`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )
    } catch (error) {
      console.error(error)
      context.setStatus(`Failed to build image packet: ${error?.message || 'unknown error.'}`, 'error')
    } finally {
      refreshPreflight()
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-image', [
    'Drop or choose images, then reorder in the image board.',
    'Use page-size and fit settings to control final packet layout.',
    'Build and download the combined PDF packet.'
  ])

  return () => {
    dropzone?.destroy()
    items.forEach((item) => URL.revokeObjectURL(item.url))
    revokeOutputUrls(outputList)
  }
}
