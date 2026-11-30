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

export const id = 'textextract'
export const navLabel = 'Text Extract'
export const label = 'Text Extract'
export const description = 'Extract text from PDF content streams, preserve basic paragraph breaks, and export a compact text-first PDF.'

export function formatParagraphs(items) {
  const sorted = [...items].sort((first, second) => {
    const yA = first.transform[5]
    const yB = second.transform[5]
    const xA = first.transform[4]
    const xB = second.transform[4]
    const tolerance = Math.min(first.height || 8, second.height || 8) * 0.2
    if (Math.abs(yA - yB) < tolerance) return xA - xB
    return yB - yA
  })

  let output = ''
  let previousY = null
  const lineHeight = sorted[0]?.height || 11

  sorted.forEach((item) => {
    const content = item.str?.trim()
    if (!content) return

    const currentY = item.transform[5]
    if (previousY !== null) {
      const delta = Math.abs(currentY - previousY)
      if (delta > lineHeight * 1.55) output += '\n\n'
      else if (delta > lineHeight * 0.24) output += '\n'
      else output += ' '
    }

    output += content
    previousY = currentY
  })

  return output
}

export function sanitizeText(text) {
  return sanitizeWinAnsiWithReport(text).text
}

export async function mount(context) {
  const { primaryPanel, secondaryPanel, createSection } = context

  let loadedDocument = null
  let dropzone = null
  const primaryEmpty = createEmptyState('No PDF loaded', 'Choose a PDF file to preview extraction expectations and generate output.')

  const loadSection = createSection('Load PDF')

  const optionsSection = createSection('Extraction Settings')
  const infoText = createParagraph('Text extraction uses PDF content streams and paragraph spacing heuristics.', 'legacy-workflow__status')
  optionsSection.append(infoText)

  const preflightSection = createSection('Preflight')
  const preflightText = createParagraph('Load a PDF to preview extraction expectations.', 'legacy-workflow__status')
  preflightSection.append(preflightText)

  const outputSection = createSection('Output')
  const runButton = document.createElement('button')
  runButton.type = 'button'
  runButton.className = 'cl-btn-primary legacy-focus-ring'
  runButton.textContent = 'Extract text'
  runButton.disabled = true
  const outputList = document.createElement('div')
  outputList.className = 'pdf-output-list'
  outputList.append(createEmptyState('No output yet', 'Load a PDF and run extraction to generate output.'))
  outputSection.append(runButton, outputList)

  const handleLoadFiles = async (files) => {
    const file = files[0]
    if (!file) return

    try {
      context.setStatus('')
      const nextDocument = await loadPdfFromFile(file)
      destroyLoadedPdf(loadedDocument)
      loadedDocument = nextDocument
      dropzone.setStatus(`${file.name} (${loadedDocument.pageCount} pages)`)
      preflightText.textContent = `Ready to extract from ${loadedDocument.pageCount} page(s). Output will contain text content only.`
      runButton.disabled = false
      primaryEmpty.remove()
      clearElement(outputList)
      outputList.append(createEmptyState('No output yet', 'Run text extraction to generate a downloadable PDF.'))
    } catch (error) {
      console.warn(error)
      dropzone.setStatus('Failed to load PDF')
      context.setStatus(`Could not load ${file.name}: ${error?.message || 'invalid or unsupported PDF.'}`, 'error')
    }
  }

  dropzone = createFileDropzone({
    id: 'textextract-file-input',
    accept: '.pdf',
    buttonLabel: 'Choose PDF file',
    statusId: 'textextract-file-status',
    statusText: 'No file selected',
    onFiles: handleLoadFiles
  })
  loadSection.append(dropzone.wrapper)

  primaryPanel.append(loadSection, optionsSection, primaryEmpty)
  secondaryPanel.append(preflightSection, outputSection)

  runButton.addEventListener('click', async () => {
    if (!loadedDocument) return

    try {
      context.setStatus('')
      const outputPdf = await createPdfDocument()
      const { StandardFonts, rgb } = PDFLib
      const font = await outputPdf.embedFont(StandardFonts.Helvetica)
      const fontSize = 10
      const margin = 48
      const lineHeight = fontSize * 1.45

      const extractedTexts = []
      let totalReplaced = 0
      for (let pageNumber = 1; pageNumber <= loadedDocument.pageCount; pageNumber += 1) {
        const page = await loadedDocument.pdfJsDoc.getPage(pageNumber)
        const textContent = await page.getTextContent()
        const result = sanitizeWinAnsiWithReport(formatParagraphs(textContent.items), font)
        totalReplaced += result.replacedCount
        extractedTexts.push(result.text)
      }

      extractedTexts.forEach((pageText) => {
        if (!pageText.trim()) return

        let outputPage = outputPdf.addPage([612, 792])
        let cursorY = 792 - margin
        const maxWidth = 612 - margin * 2

        const paragraphs = pageText.split('\n\n')
        paragraphs.forEach((paragraph) => {
          const words = paragraph.split(/\s+/).filter(Boolean)
          let currentLine = ''

          words.forEach((word) => {
            const safeWord = word
            const nextLine = currentLine ? `${currentLine} ${safeWord}` : safeWord
            const width = font.widthOfTextAtSize(nextLine, fontSize)
            if (width <= maxWidth) {
              currentLine = nextLine
              return
            }

            if (cursorY < margin + lineHeight) {
              outputPage = outputPdf.addPage([612, 792])
              cursorY = 792 - margin
            }

            if (currentLine) {
              outputPage.drawText(currentLine, {
                x: margin,
                y: cursorY,
                size: fontSize,
                font,
                color: rgb(0, 0, 0)
              })
              cursorY -= lineHeight
            }
            currentLine = safeWord
          })

          if (currentLine) {
            if (cursorY < margin + lineHeight) {
              outputPage = outputPdf.addPage([612, 792])
              cursorY = 792 - margin
            }

            outputPage.drawText(currentLine, {
              x: margin,
              y: cursorY,
              size: fontSize,
              font,
              color: rgb(0, 0, 0)
            })
            cursorY -= lineHeight
          }

          cursorY -= lineHeight * 0.5
        })
      })

      if (outputPdf.getPageCount() === 0) {
        outputPdf.addPage([612, 792])
      }

      const bytes = await outputPdf.save()
      const filename = `${loadedDocument.file.name.replace(/\.pdf$/i, '')}_text_extract.pdf`

      clearElement(outputList)
      if (totalReplaced > 0) {
        const warningText = formatWinAnsiWarning(totalReplaced)
        context.setStatus(warningText, 'warning')
        outputList.append(createParagraph(`Warning: ${warningText}`, 'pdf-warning-note legacy-workflow__status'))
      }
      outputList.append(
        createParagraph(`Created ${filename} (${formatBytes(bytes.byteLength || bytes.length || 0)}).`, 'legacy-workflow__status'),
        createOutputLink(filename, bytes, outputList)
      )
    } catch (error) {
      console.error(error)
      context.setStatus(`Text extraction failed: ${error?.message || 'unknown error.'}`, 'error')
    }
  })

  window.LegacyGuidance?.maybeShow('pdf-studio-text-extract', [
    'Load one PDF and review preflight expectations for text-only output.',
    'Run extraction to create a compact PDF focused on text content.',
    'Download from the output panel and manually spot-check formatting.'
  ])

  return () => {
    dropzone?.destroy()
    destroyLoadedPdf(loadedDocument)
    revokeOutputUrls(outputList)
  }
}
