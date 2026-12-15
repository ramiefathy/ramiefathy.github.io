import { clearElement, createEmptyState, createOutputLink, createParagraph, formatBytes } from './common.js'

export const id = 'metadata'
export const navLabel = 'Metadata'
export const label = 'Metadata Inspector & Scrubber'
export const description = 'Inspect PDF document information and scrub or reset standard metadata fields before sharing.'

const NORMALIZED_DATE = '2000-01-01T00:00:00.000Z'
const LOAD_OPTIONS = { ignoreEncryption: true, updateMetadata: false }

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
    ModificationDate: pdfDocument.getModificationDate()?.toISOString() || ''
  }
}

function renderMetadataTable(target, current, next) {
  clearElement(target)
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'

  const header = document.createElement('tr')
  header.innerHTML = '<th style="text-align:left; padding:8px; border-bottom:1px solid var(--cl-border);">Field</th><th style="text-align:left; padding:8px; border-bottom:1px solid var(--cl-border);">Current</th><th style="text-align:left; padding:8px; border-bottom:1px solid var(--cl-border);">After scrub</th>'
  table.append(header)

  Object.keys(current).forEach((fieldName) => {
    const row = document.createElement('tr')
    for (const value of [fieldName, current[fieldName], next[fieldName]]) {
      const cell = row.insertCell()
      cell.style.cssText = 'padding:8px; border-bottom:1px solid var(--cl-border)'
      cell.textContent = value || '—'
    }
    row.cells[0].style.fontWeight = '600'
    table.append(row)
  })

  target.append(table)
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  // Keep the bytes and the inspector's readback paired for each source.
  let original = null
  let latest = null
  let loadVersion = 0

  const loadSection = createSection('Load PDF')
  const inputWrapper = document.createElement('div')
  inputWrapper.className = 'cl-file-input'
  inputWrapper.innerHTML = `
    <input type="file" id="metadata-file-input" accept=".pdf">
    <label for="metadata-file-input" class="cl-file-input__trigger legacy-focus-ring">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="17 8 12 3 7 8"></polyline>
        <line x1="12" y1="3" x2="12" y2="15"></line>
      </svg>
      <span class="cl-file-input__label">Choose PDF file</span>
    </label>
    <span class="cl-file-input__status" id="metadata-file-status">No file selected</span>
  `
  loadSection.append(inputWrapper)

  const scrubSection = createSection('Scrub Controls')
  const scrubGrid = document.createElement('div')
  scrubGrid.className = 'pdf-form-grid columns-2'
  scrubGrid.innerHTML = `
    <div class="legacy-workflow__field">
      <label for="metadata-source">Edit from</label>
      <select id="metadata-source">
        <option value="original">Original PDF</option>
        <option value="latest" disabled>Last verified output</option>
      </select>
      <label><input type="checkbox" id="metadata-clear-fields" checked> Clear title/author/subject/keywords</label>
      <label><input type="checkbox" id="metadata-clear-dates" checked> Set creation and modification dates to January 1, 2000 at midnight UTC</label>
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

  primaryPanel.append(loadSection, scrubSection, metadataSection)

  const notesSection = createSection('What this does / does not do')
  const notes = document.createElement('ul')
  notes.className = 'notes-list'
  notes.innerHTML = `
    <li>Removes or rewrites standard PDF document information fields.</li>
    <li>After export, further edits start from the last verified output. Choose Original PDF to start over.</li>
    <li><strong>This is not de-identification.</strong> Visible text, images, and page content remain unchanged.</li>
    <li>Embedded XMP metadata may persist depending on document internals.</li>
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

  secondaryPanel.append(notesSection, outputSection)

  const fileInput = inputWrapper.querySelector('#metadata-file-input')
  const fileStatus = inputWrapper.querySelector('#metadata-file-status')
  const clearFields = scrubGrid.querySelector('#metadata-clear-fields')
  const clearDates = scrubGrid.querySelector('#metadata-clear-dates')
  const newTitleInput = scrubGrid.querySelector('#metadata-new-title')
  const newAuthorInput = scrubGrid.querySelector('#metadata-new-author')
  const sourceInput = scrubGrid.querySelector('#metadata-source')
  const latestOption = sourceInput.querySelector('[value="latest"]')
  const selectedSource = () => sourceInput.value === 'latest' ? latest : original

  const buildProjectedMetadata = (currentMetadata) => {
    const next = { ...currentMetadata }

    if (clearFields.checked) {
      next.Title = ''
      next.Author = ''
      next.Subject = ''
      next.Keywords = ''
    }

    if (newTitleInput.value.trim()) {
      next.Title = newTitleInput.value.trim()
    }
    if (newAuthorInput.value.trim()) {
      next.Author = newAuthorInput.value.trim()
    }

    if (clearDates.checked) {
      next.CreationDate = NORMALIZED_DATE
      next.ModificationDate = NORMALIZED_DATE
    }

    return next
  }

  const refreshMetadataDiff = () => {
    const source = selectedSource()
    if (!source) {
      metadataTableHost.replaceChildren(
        createEmptyState('No PDF loaded', 'Choose a PDF file to inspect current metadata and preview scrubbed output.')
      )
      return
    }

    renderMetadataTable(metadataTableHost, source.metadata, buildProjectedMetadata(source.metadata))
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0]
    if (!file) return

    const version = ++loadVersion
    original = latest = null
    sourceInput.value = 'original'
    latestOption.disabled = true
    newTitleInput.value = newAuthorInput.value = ''
    runButton.disabled = true
    fileStatus.textContent = 'Reading PDF…'
    refreshMetadataDiff()
    clearElement(outputList)
    outputList.append(createEmptyState('No output yet', 'Scrub metadata to generate a downloadable PDF.'))
    try {
      const bytes = await file.arrayBuffer()
      const doc = await PDFLib.PDFDocument.load(bytes, LOAD_OPTIONS)
      if (version !== loadVersion) return
      original = { name: file.name, bytes, metadata: getStandardMetadata(doc) }
      fileStatus.textContent = file.name
      runButton.disabled = false
      refreshMetadataDiff()
    } catch {
      if (version === loadVersion) fileStatus.textContent = 'Unable to inspect this PDF. Choose another file.'
    }
  })

  scrubSection.addEventListener('input', refreshMetadataDiff)
  sourceInput.addEventListener('change', refreshMetadataDiff)

  runButton.addEventListener('click', async () => {
    const source = selectedSource()
    if (!source || runButton.disabled) return
    const projected = buildProjectedMetadata(source.metadata)
    const controls = [fileInput, runButton, ...scrubGrid.querySelectorAll('input, select')]
    controls.forEach(control => { control.disabled = true })
    try {
      const doc = await PDFLib.PDFDocument.load(source.bytes, LOAD_OPTIONS)
      if (projected.Title !== source.metadata.Title) doc.setTitle(projected.Title)
      if (projected.Author !== source.metadata.Author) doc.setAuthor(projected.Author)
      if (clearFields.checked) {
        doc.setSubject('')
        doc.setKeywords([])
      }
      if (clearDates.checked) {
        doc.setCreationDate(new Date(projected.CreationDate))
        doc.setModificationDate(new Date(projected.ModificationDate))
      }

      const bytes = await doc.save()
      const metadata = getStandardMetadata(await PDFLib.PDFDocument.load(bytes, LOAD_OPTIONS))
      if (Object.keys(projected).some(field => metadata[field] !== projected[field])) {
        throw new Error('Output metadata differs from the preview.')
      }
      latest = { name: original.name, bytes, metadata }
      latestOption.disabled = false
      sourceInput.value = 'latest'
      refreshMetadataDiff()
      const filename = `${original.name.replace(/\.pdf$/i, '')}_metadata_scrubbed.pdf`
      outputList.replaceChildren(
        createParagraph(`Verified standard document fields (${formatBytes(bytes.byteLength)}).`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes)
      )
    } catch {
      outputList.replaceChildren(createParagraph('Could not verify the PDF against the preview. No new file was produced.'))
    } finally {
      controls.forEach(control => { control.disabled = false })
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-metadata', [
    'Load a PDF and review the current metadata values in the diff table.',
    'Choose whether to clear fields, normalize dates, or set replacement title/author values.',
    'Export scrubbed output and verify the resulting metadata panel.'
  ])

  return () => {}
}
