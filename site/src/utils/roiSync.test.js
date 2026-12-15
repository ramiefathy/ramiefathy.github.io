import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { JSDOM } from 'jsdom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const page = readFileSync(new URL('../../public/apps/dermpath-roi-editor/index.html', import.meta.url), 'utf8')
const journalKey = 'dermpath-roi-sync-v2'
const fields = ['test-plate-1', 'test-plate-2']
const rois = label => [{ n: 1, style: 'box', label, box: [20, 30, 180, 200] }]
const deck = fields.map((id, index) => ({
  t: 'labeled', caseNum: index + 1, title: id, caseId: id,
  fields: [{ id, w: 400, h: 300, rois: rois('Original') }]
}))
const [markup, embedded] = page.split('<script>\nconst S=')
const program = new Script('const S=' + JSON.stringify(deck) + ';\n' + embedded.slice(embedded.indexOf('\n')).split('</script>')[0])

describe('ROI editor with a simulated annotation service', () => {
  let w, server, online, writes, hold, rejectWrite
  const journal = () => JSON.parse(w.localStorage.getItem(journalKey))
  const find = selector => w.document.querySelector(selector)
  const action = name => find('[data-roi-action="' + name + '"]').click()
  const status = () => find('[data-cloud-sync-pill]').textContent
  const start = () => {
    const storage = w ? { ...w.localStorage } : {}
    w?.close()
    const dom = new JSDOM(markup, { url: 'https://example.test/', runScripts: 'outside-only' })
    w = dom.window
    w.CSS = { escape: v => v }
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true }
    Object.entries(storage).forEach(([key, value]) => w.localStorage.setItem(key, value))
    w.fetch = async (_url, options) => {
      if (!online) throw new Error('Offline')
      if (options.method === 'PUT') {
        const payload = JSON.parse(options.body)
        writes.push(payload)
        if (hold) await hold
        if (!rejectWrite) server = payload.edits
      }
      return { ok: true, json: async () => ({ ok: true, edits: structuredClone(server) }) }
    }
    program.runInContext(dom.getInternalVMContext())
    find('[data-action="toggle-edit-rois"]').click()
  }
  const type = text => {
    const input = find('[data-roi-input="label"]')
    input.value = text
    input.dispatchEvent(new w.Event('input', { bubbles: true }))
  }
  const review = choice => {
    action('sync')
    const dialog = find('#roiConflict')
    expect(dialog.open).toBe(true)
    dialog.returnValue = choice
    dialog.open = false
    dialog.onclose()
  }
  beforeEach(async () => {
    server = { [fields[0]]: rois('Cloud A'), [fields[1]]: rois('Cloud B') }
    online = true
    writes = []
    hold = null
    rejectWrite = false
    start()
    await vi.waitFor(() => expect(status()).toContain('Cloud Saved'))
  })
  afterEach(() => { w.close(); w = undefined })

  it('retains offline edits and deletions on reload until the service confirms them', async () => {
    online = false
    type('Edited A')
    w.DECK_API.goTo(1)
    find('[data-action="toggle-edit-rois"]').click()
    action('reset-image')
    expect(journal().pending[fields[1]]).toMatchObject({ deleted: true, base: rois('Cloud B') })
    start()
    expect(find('[data-roi-input="label"]').value).toBe('Edited A')
    expect(w.DECK_API.roiEdits()[fields[1]]).toBeUndefined()
    online = true
    rejectWrite = true
    w.dispatchEvent(new w.Event('online'))
    await vi.waitFor(() => expect(writes.length).toBeGreaterThan(0))
    expect(writes[0].deletedKeys).toEqual([fields[1]])
    expect(status()).toContain('2 pending')
    expect(Object.keys(journal().pending)).toHaveLength(2)
    rejectWrite = false
    action('sync')
    await vi.waitFor(() => expect(status()).toContain('Cloud Saved'))
    expect(server[fields[0]][0].label).toBe('Edited A')
    expect(server[fields[1]]).toBeUndefined()
    expect(journal().pending).toEqual({})
  })

  it.each(['cloud', 'local'])('requires an explicit choice on divergent changes and accepts %s', async choice => {
    online = false
    type('My revision')
    server[fields[0]] = rois('Colleague revision')
    online = true
    start()
    await vi.waitFor(() => expect(status()).toContain('Review conflicts'))
    expect(find('[data-roi-input="label"]').value).toBe('My revision')
    expect(writes).toHaveLength(0)
    review('later')
    expect(find('#roiRemote').textContent).toContain('Colleague revision')
    expect(find('#roiLocal').textContent).toContain('My revision')
    expect(journal().pending[fields[0]].base).toEqual(rois('Cloud A'))
    review(choice)
    await vi.waitFor(() => expect(journal().pending).toEqual({}))
    const expected = choice === 'local' ? 'My revision' : 'Colleague revision'
    expect(server[fields[0]][0].label).toBe(expected)
    expect(w.DECK_API.roiEdits()[fields[0]][0].label).toBe(expected)
    expect(writes).toHaveLength(choice === 'local' ? 1 : 0)
  })

  it('rebases an in-flight edit instead of acknowledging the later revision', async () => {
    let release
    hold = new Promise(resolve => { release = resolve })
    type('First edit')
    action('sync')
    await vi.waitFor(() => expect(writes).toHaveLength(1))
    type('Second edit')
    release()
    await vi.waitFor(() => expect(journal().pending[fields[0]]?.base?.[0]?.label).toBe('First edit'))
    expect(journal().edits[fields[0]][0].label).toBe('Second edit')
    await vi.waitFor(() => expect(journal().pending).toEqual({}))
    expect(writes).toHaveLength(2)
    expect(server[fields[0]][0].label).toBe('Second edit')
  })

  it('preserves unsynchronized legacy records with no known base until review', async () => {
    w.localStorage.removeItem(journalKey)
    w.localStorage.setItem('dermpath-roi-edits-v1', JSON.stringify({
      [fields[0]]: rois('Legacy revision'), [fields[1]]: rois('Cloud B')
    }))
    start()
    await vi.waitFor(() => expect(status()).toContain('Review conflicts (1)'))
    expect(writes).toHaveLength(0)
    expect(journal().edits[fields[0]][0].label).toBe('Legacy revision')
    expect(journal().pending[fields[1]]).toBeUndefined()
  })

  it('protects a reset when the server field was changed independently', async () => {
    online = false
    action('reset-image')
    server[fields[0]] = rois('Colleague revision')
    online = true
    start()
    await vi.waitFor(() => expect(status()).toContain('Review conflicts'))
    expect(writes).toHaveLength(0)
    expect(journal().pending[fields[0]].deleted).toBe(true)
    review('local')
    await vi.waitFor(() => expect(journal().pending).toEqual({}))
    expect(writes[0].deletedKeys).toEqual([fields[0]])
    expect(server[fields[0]]).toBeUndefined()
  })
})
