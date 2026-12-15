// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as PDFLib from 'pdf-lib'
import { mount as mountOrganizer } from '../../public/apps/shared/pdf-studio/tools/organizer.js'
import { mount as mountMetadata } from '../../public/apps/shared/pdf-studio/tools/metadata.js'

const { degrees, PDFDocument } = PDFLib
const find = selector => document.querySelector(selector)
const btn = label => [...document.querySelectorAll('button')].find(button => button.textContent === label)
const change = (selector, value) => {
  const input = find(selector)
  if (typeof value === 'boolean') input.checked = value
  else input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
let dispose
let files
const load = async mount => {
  const pdf = await PDFDocument.create()
  pdf.setTitle('Test title')
  pdf.setAuthor('Original author')
  pdf.setSubject('Test subject')
  pdf.setKeywords(['Example'])
  pdf.setCreationDate(new Date('2026-01-01T00:00:00Z'))
  for (const angle of [0, 90, 180, 270]) pdf.addPage().setRotation(degrees(angle))
  const bytes = await pdf.save()
  dispose = await mount({
    primaryPanel: document.body, secondaryPanel: document.body,
    createSection: () => document.createElement('section')
  })
  const input = find('input[type="file"]')
  Object.defineProperty(input, 'files', { value: [{ name: 'sample.pdf', arrayBuffer: async () => bytes.buffer }] })
  input.dispatchEvent(new Event('change'))
  await vi.waitFor(() => expect(find('.cl-btn-primary').disabled).toBe(false))
}

const output = async button => {
  const n = files.length
  button.click()
  await vi.waitFor(() => expect(files.length).toBeGreaterThan(n))
  const bytes = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(files.at(-1))
  })
  return PDFDocument.load(bytes, { updateMetadata: false })
}

beforeEach(() => {
  files = []
  vi.stubGlobal('PDFLib', PDFLib)
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('pdfjsLib', { GlobalWorkerOptions: {}, getDocument: () => ({ promise: Promise.resolve({
    numPages: 4, getPage: () => ({
      getViewport: () => ({ width: 200, height: 300 }),
      render: () => ({ promise: Promise.resolve() })
    })
  }) }) })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({})
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  vi.stubGlobal('URL', {
    createObjectURL: blob => { files.push(blob); return 'blob:sample' },
    revokeObjectURL: () => {}
  })
})
afterEach(() => {
  dispose?.()
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('PDF exports match the editor', () => {
  it('compares every field on both the last-output and original-file paths', async () => {
    await load(mountMetadata)
    async function verify() {
      const preview = [...document.querySelectorAll('table tr')].slice(1)
        .map(row => row.cells[2].textContent)
      const doc = await output(btn('Scrub metadata'))
      expect(preview).toEqual([
        doc.getTitle(), doc.getAuthor(), doc.getSubject(), doc.getKeywords(),
        doc.getProducer(), doc.getCreator(), doc.getCreationDate()?.toISOString(),
        doc.getModificationDate()?.toISOString()
      ].map(value => value || '—'))
      return doc
    }
    expect((await verify()).getCreationDate().toISOString()).toBe('2000-01-01T00:00:00.000Z')
    expect(find('#metadata-source').value).toBe('latest')
    change('#metadata-clear-fields', false)
    change('#metadata-new-title', 'New title')
    expect((await verify()).getAuthor()).toBe('')
    change('#metadata-source', 'original')
    change('#metadata-clear-dates', false)
    const original = await verify()
    expect(original.getAuthor()).toBe('Original author')
    expect(original.getTitle()).toBe('New title')
    expect(original.getCreationDate().getUTCFullYear()).toBe(2026)
  })

  it('composes all four input rotations and refreshes the inspector on history changes', async () => {
    await load(mountOrganizer)
    find('[data-page="4"]').dispatchEvent(new MouseEvent('click', { shiftKey: true }))
    const check = async (action, expected) => {
      find('[data-action="' + action + '"]').click()
      await vi.waitFor(() => expect(find('.pdf-preview-frame canvas').style.transform).toBe('rotate(' + expected + 'deg)'))
      const doc = await output(btn('Save Updated PDF'))
      expect(doc.getPages().map(page => page.getRotation().angle))
        .toEqual([0, 90, 180, 270].map(angle => (angle + expected) % 360))
    }
    await check('rotate-right', 90)
    await check('undo', 0)
    await check('redo', 90)
    await check('reset', 0)
    await check('rotate-left', 270)
  })

  it('extracts and removes exactly the visual range after reordering', async () => {
    await load(mountOrganizer)
    const tile = i => find('[data-page="' + i + '"]')
    const start = Object.assign(new Event('dragstart'), { dataTransfer: { setData() {} } })
    tile(4).dispatchEvent(start)
    tile(2).dispatchEvent(new Event('drop'))
    tile(1).click()
    tile(4).dispatchEvent(new MouseEvent('click', { shiftKey: true }))
    expect([...document.querySelectorAll('.is-selected')].map(el => el.dataset.page)).toEqual(['1', '4'])
    const selected = await output(btn('Extract Selection'))
    expect(selected.getPages().map(page => page.getRotation().angle)).toEqual([0, 270])
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    btn('Delete / Restore').click()
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('Remove 2'))
    expect(document.querySelectorAll('.is-deleted')).toHaveLength(0)
    btn('Delete / Restore').click()
    const remaining = await output(btn('Save Updated PDF'))
    expect(remaining.getPages().map(page => page.getRotation().angle)).toEqual([90, 180])
  })
})
