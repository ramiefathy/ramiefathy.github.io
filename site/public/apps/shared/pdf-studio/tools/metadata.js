import {
  clearElement,
  createEmptyState,
  createFileDropzone,
  createOutputLink,
  createParagraph,
  formatBytes,
  revokeOutputUrls
} from './common.js'

export const id = 'metadata'
export const navLabel = 'Metadata'
export const label = 'Metadata Inspector & Scrubber'
export const description = 'Inspect PDF document information and scrub or reset standard metadata fields and XMP streams before sharing.'

function collectReachableObjectKeys(context) {
  const { PDFRef, PDFDict, PDFArray, PDFStream } = globalThis.PDFLib
  const visited = new Set()
  const stack = Object.values(context.trailerInfo || {}).filter(Boolean)

  while (stack.length > 0) {
    const value = stack.pop()
    if (!value) continue

    if (value instanceof PDFRef) {
      const key = value.toString()
      if (visited.has(key)) continue
      visited.add(key)
      const target = context.lookup(value)
      if (target) stack.push(target)
    } else if (value instanceof PDFDict) {
      for (const [, entry] of value.entries()) {
        stack.push(entry)
      }
    } else if (value instanceof PDFArray) {
      for (let index = 0; index < value.size(); index += 1) {
        stack.push(value.get(index))
      }
    } else if (value instanceof PDFStream) {
      if (value.dict) stack.push(value.dict)
    }
  }

  return visited
}

function deleteDictEntriesAndRefs(dict, keepKeys = null) {
  if (!dict) return
  for (const key of Array.from(dict.keys())) {
    const name = typeof key.decodeText === 'function' ? key.decodeText() : String(key)
    if (keepKeys && keepKeys.has(name)) continue
    dict.delete(key)
  }
}

function stripMetadataKeysFromGraph(context, rootRef) {
  const { PDFName, PDFRef, PDFDict, PDFArray, PDFStream } = globalThis.PDFLib
  const metadataKey = PDFName.of('Metadata')
  const pieceInfoKey = PDFName.of('PieceInfo')
  const visited = new Set()
  const stack = rootRef ? [rootRef] : []

  while (stack.length > 0) {
    const value = stack.pop()
    if (!value) continue

    if (value instanceof PDFRef) {
      const key = value.toString()
      if (visited.has(key)) continue
      visited.add(key)
      const target = context.lookup(value)
      if (target) stack.push(target)
    } else if (value instanceof PDFDict) {
      value.delete(metadataKey)
      value.delete(pieceInfoKey)
      for (const [, entry] of value.entries()) {
        stack.push(entry)
      }
    } else if (value instanceof PDFArray) {
      for (let index = 0; index < value.size(); index += 1) {
        stack.push(value.get(index))
      }
    } else if (value instanceof PDFStream) {
      if (value.dict) {
        value.dict.delete(metadataKey)
        value.dict.delete(pieceInfoKey)
        stack.push(value.dict)
      }
    }
  }
}

export function deepScrubPdfMetadata(
  pdfDocument,
  { clearFields = true, clearDates = true, newTitle = '', newAuthor = '' } = {}
) {
  const { PDFDict, PDFRef } = globalThis.PDFLib
  const context = pdfDocument.context

  if (clearFields) {
    stripMetadataKeysFromGraph(context, context.trailerInfo.Root)

    const infoRef = context.trailerInfo.Info
    const infoDict = infoRef ? context.lookupMaybe(infoRef, PDFDict) : null
    if (infoDict) {
      const keepKeys = clearDates ? null : new Set(['/CreationDate', '/ModDate', 'CreationDate', 'ModDate'])
      deleteDictEntriesAndRefs(infoDict, keepKeys)
      if (Array.from(infoDict.keys()).length === 0 && !newTitle && !newAuthor && !clearDates) {
        if (infoRef instanceof PDFRef) context.delete(infoRef)
        delete context.trailerInfo.Info
      }
    }

    delete context.trailerInfo.ID
  }

  if (newTitle) {
    pdfDocument.setTitle(newTitle)
  }
  if (newAuthor) {
    pdfDocument.setAuthor(newAuthor)
  }

  if (clearDates) {
    const fallbackDate = new Date('2000-01-01T00:00:00.000Z')
    pdfDocument.setCreationDate(fallbackDate)
    pdfDocument.setModificationDate(fallbackDate)
  }

  // Prune orphaned/unreferenced objects from prior incremental saves or scrubbed XMP/Info refs.
  const reachable = collectReachableObjectKeys(context)
  let removedOrphans = 0
  for (const [ref] of Array.from(context.enumerateIndirectObjects())) {
    if (!reachable.has(ref.toString())) {
      context.delete(ref)
      removedOrphans += 1
    }
  }
  return { removedOrphans }
}

function hasXmpMetadata(pdfDocument) {
  try {
    const metadataKey = PDFLib.PDFName.of('Metadata')
    if (pdfDocument?.catalog?.has?.(metadataKey)) return true
    return pdfDocument.getPages().some((page) => page.node?.has?.(metadataKey))
  } catch {
    return false
  }
}

function getStandardMetadata(pdfDocument) {
  const rawKeywords = pdfDocument.getKeywords?.()
  const normalizedKeywords = Array.isArray(rawKeywords)
    ? rawKeywords.join(', ')
    : (typeof rawKeywords === 'string' ? rawKeywords : '')

  return {
    Title: pdfDocument.getTitle() || '',
    Author: pdfDocument.getAuthor() || '',
    Subject: pdfDocument.getSubject() || '',
    Keywords: normalizedKeywords,
    Producer: pdfDocument.getProducer() || '',
    Creator: pdfDocument.getCreator() || '',
    CreationDate: pdfDocument.getCreationDate()?.toISOString() || '',
    ModificationDate: pdfDocument.getModificationDate()?.toISOString() || '',
    XMPMetadata: hasXmpMetadata(pdfDocument) ? 'Present (XMP stream)' : ''
  }
}

function renderMetadataTable(target, current, next) {
  clearElement(target)
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'

  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  ;['Field', 'Current', 'After scrub'].forEach((headingText) => {
    const th = document.createElement('th')
    th.scope = 'col'
    th.style.textAlign = 'left'
    th.style.padding = '8px'
    th.style.borderBottom = '1px solid var(--cl-border)'
    th.textContent = headingText
    headerRow.append(th)
  })
  thead.append(headerRow)
  table.append(thead)

  const tbody = document.createElement('tbody')
  Object.keys(current).forEach((fieldName) => {
    const row = document.createElement('tr')

    const fieldCell = document.createElement('td')
    fieldCell.style.padding = '8px'
    fieldCell.style.borderBottom = '1px solid var(--cl-border)'
    fieldCell.style.fontWeight = '600'
    fieldCell.textContent = fieldName

    const currentCell = document.createElement('td')
    currentCell.style.padding = '8px'
    currentCell.style.borderBottom = '1px solid var(--cl-border)'
    currentCell.textContent = current[fieldName] || '—'

    const nextCell = document.createElement('td')
    nextCell.style.padding = '8px'
    nextCell.style.borderBottom = '1px solid var(--cl-border)'
    nextCell.textContent = next[fieldName] || '—'

    row.append(fieldCell, currentCell, nextCell)
    tbody.append(row)
  })
  table.append(tbody)

  target.append(table)
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  let loadedFile = null
  let loadedBuffer = null
  let currentMetadata = null
  let dropzone = null

  const loadSection = createSection('Load PDF')
  const scrubSection = createSection('Scrub Controls')
  const scrubGrid = document.createElement('div')
  scrubGrid.className = 'pdf-form-grid columns-2'
  scrubGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label><input type="checkbox" id="metadata-clear-fields" checked> Clear title/author/subject/keywords/producer/creator &amp; XMP</label>
      <label><input type="checkbox" id="metadata-clear-dates" checked> Normalize creation/modification dates</label>
    </div>
    <div class="legacy-workflow__field">
      <label for="metadata-new-title">New title (optional)</label>
      <input id="metadata-new-title" type="text" placeholder="Consult Note">
      <label for="metadata-new-author">New author (optional)</label>
      <input id="metadata-new-author" type="text" placeholder="Dermatology Team">
    </div>
  `
  scrubSection.append(scrubGrid)

  const metadataSection = createSection('Metadata Diff')
  const metadataTableHost = document.createElement('div')
  metadataTableHost.append(createEmptyState('No PDF loaded', 'Choose a PDF file to inspect current metadata and preview scrubbed output.'))
  metadataSection.append(metadataTableHost)

  const notesSection = createSection('What this does / does not do')
  const notes = document.createElement('ul')
  notes.className = 'notes-list'
  notes.innerHTML = `
    <li>Removes or rewrites standard PDF document information fields, Producer/Creator tags, and catalog XMP metadata streams.</li>
    <li>Normalizes metadata timestamps when requested.</li>
    <li><strong>This is not de-identification.</strong> Visible text, images, and page content remain unchanged.</li>
  `
  notesSection.append(notes)

  const outputSection = createSection('Output')
  const runButton = document.createElement('button')
  runButton.type = 'button'
  runButton.className = 'cl-btn-primary legacy-focus-ring'
  runButton.textContent = 'Scrub metadata'
  runButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load a PDF and scrub metadata to generate output.'))
  outputSection.append(runButton, outputList)

  const clearFields = scrubGrid.querySelector('#metadata-clear-fields')
  const clearDates = scrubGrid.querySelector('#metadata-clear-dates')
  const newTitleInput = scrubGrid.querySelector('#metadata-new-title')
  const newAuthorInput = scrubGrid.querySelector('#metadata-new-author')

  const buildProjectedMetadata = () => {
    if (!currentMetadata) return null
    const next = { ...currentMetadata }

    if (clearFields.checked) {
      next.Title = ''
      next.Author = ''
      next.Subject = ''
      next.Keywords = ''
      next.Producer = ''
      next.Creator = ''
      next.XMPMetadata = ''
    }

    if (newTitleInput.value.trim()) {
      next.Title = newTitleInput.value.trim()
    }
    if (newAuthorInput.value.trim()) {
      next.Author = newAuthorInput.value.trim()
    }

    if (clearDates.checked) {
      next.CreationDate = ''
      next.ModificationDate = ''
    }

    return next
  }

  const refreshMetadataDiff = () => {
    if (!currentMetadata) {
      metadataTableHost.replaceChildren(
        createEmptyState('No PDF loaded', 'Choose a PDF file to inspect current metadata and preview scrubbed output.')
      )
      return
    }

    const projected = buildProjectedMetadata()
    renderMetadataTable(metadataTableHost, currentMetadata, projected)
  }

  const handleLoadFiles = async (files) => {
    const file = files[0]
    if (!file) return

    try {
      context.setStatus('')
      const buffer = await file.arrayBuffer()
      const pdfDocument = await PDFLib.PDFDocument.load(buffer, {
        ignoreEncryption: true,
        updateMetadata: false
      })
      if (pdfDocument.isEncrypted) {
        loadedFile = null
        loadedBuffer = null
        currentMetadata = null
        runButton.disabled = true
        refreshMetadataDiff()
        dropzone.setStatus('Encrypted PDF unsupported')
        context.setStatus('This PDF is encrypted and cannot have metadata safely inspected or scrubbed without decrypting first.', 'error')
        return
      }

      loadedFile = file
      loadedBuffer = buffer
      currentMetadata = getStandardMetadata(pdfDocument)
      dropzone.setStatus(file.name)
      runButton.disabled = false
      refreshMetadataDiff()
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Scrub metadata to generate a downloadable PDF.'))
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or unsupported PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'metadata-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'metadata-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, scrubSection, metadataSection)
  secondaryPanel.append(notesSection, outputSection)

  scrubSection.addEventListener('input', refreshMetadataDiff)

  runButton.addEventListener('click', async () => {
    if (!loadedBuffer || !loadedFile) return

    try {
      context.setStatus('')
      const pdfDocument = await PDFLib.PDFDocument.load(loadedBuffer, {
        ignoreEncryption: true,
        updateMetadata: false
      })
      if (pdfDocument.isEncrypted) {
        throw new Error('Encrypted PDFs cannot have metadata safely scrubbed without decrypting first.')
      }

      const { removedOrphans } = deepScrubPdfMetadata(pdfDocument, {
        clearFields: clearFields.checked,
        clearDates: clearDates.checked,
        newTitle: newTitleInput.value.trim(),
        newAuthor: newAuthorInput.value.trim()
      })

      const bytes = await pdfDocument.save()
      const filename = `${loadedFile.name.replace(/\.pdf$/i, '')}_metadata_scrubbed.pdf`

      const postCheckDocument = await PDFLib.PDFDocument.load(bytes, {
        ignoreEncryption: true,
        updateMetadata: false
      })
      currentMetadata = getStandardMetadata(postCheckDocument)
      refreshMetadataDiff()

      clearElement(outputList)
      const orphanSuffix = removedOrphans > 0 ? ` Pruned ${removedOrphans} unreferenced PDF object(s).` : ''
      outputList.append(
        createParagraph(`Metadata scrub complete (${formatBytes(bytes.byteLength || bytes.length || 0)}).${orphanSuffix}`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )
    } catch (error) {
      console.error(error)
      context.setStatus(`Metadata scrub failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-metadata', [
    'Load a PDF and review the current metadata values in the diff table.',
    'Choose whether to clear fields, normalize dates, or set replacement title/author values.',
    'Export scrubbed output and verify the resulting metadata panel.'
  ])

  return () => {
    dropzone?.destroy()
    revokeOutputUrls(outputList)
  }
}
