import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { JSDOM } from 'jsdom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const source = name => readFileSync(new URL('../../public/apps/dermatology-scribe/' + name, import.meta.url), 'utf8')
const script = new Script(source('app.js'))
const html = source('index.html')

describe('RAMIE encounter restoration', () => {
  let w, records, sockets, writes
  const element = id => w.document.getElementById(id)
  const input = (id, text) => {
    element(id).value = text
    element(id).dispatchEvent(new w.Event('input', { bubbles: true }))
  }

  beforeEach(async () => {
    const dom = new JSDOM(html, { url: 'https://example.test/', runScripts: 'outside-only' })
    w = dom.window
    records = new Map()
    sockets = []
    writes = []
    w.console.log = () => {}
    w.TextEncoder = TextEncoder
    w.LegacyShell = { setSaved: vi.fn() }
    w.sessionStorage.setItem('dermascribe.websocketUrl', 'ws://localhost:8765')
    w.sessionStorage.setItem('dermascribe.sessionToken', 'synthetic-test')
    w.WebSocket = class {
      static OPEN = 1
      static CONNECTING = 0
      readyState = 1
      sent = []
      constructor() {
        sockets.push(this)
        queueMicrotask(() => this.onopen?.())
      }
      close() { this.readyState = 3 }
      send(data) { this.sent.push(JSON.parse(data)) }
      receive(data) { this.onmessage({ data: JSON.stringify(data) }) }
    }
    script.runInContext(dom.getInternalVMContext())
    w.getLatestAutosaveDraft = async () => null
    w.loadSessionFromStorage = async id => records.get(id)
    // Exercise the real snapshot and transaction path with in-memory storage.
    w.openDatabase = async () => ({
      transaction: () => {
        const store = {
          index: () => ({ getAllKeys: () => ({ result: [] }) }),
          add: record => writes.push(record)
        }
        const tx = { objectStore: () => store }
        queueMicrotask(() => tx.oncomplete())
        return tx
      }
    })
    await new Promise(resolve => w.document.addEventListener('DOMContentLoaded', resolve, { once: true }))
    w.beginNewTranscriptionSession()
    const first = sockets[0]
    first.receive({ type: 'status', event: 'session_reset', resetId: first.sent.at(-1).data.resetId })
  })
  afterEach(() => w.close())

  it.each(['B transcript', ''])('removes previous inputs and late outputs when restoring "%s"', async transcript => {
    const first = sockets[0]
    input('transcriptSummary', 'A_ONLY summary')
    input('diagnosesInput', 'A_ONLY diagnoses')
    w.generateManagementPlan()
    first.receive({ type: 'discussion_response', text: 'A_ONLY plan' })
    first.receive({ type: 'initial_generation_complete', aiAnalysis: 'A_ONLY analysis', draftNote: 'A_ONLY note' })
    expect(w.getFullNoteContent()).toContain('A_ONLY plan')
    w.backToHome()
    records.set(2, { type: 'transcription', transcript })
    const restoring = w.loadSavedSession(2)
    expect(w.getFullNoteContent()).toBe('')
    first.receive({ type: 'note_updated', draftNote: 'A_ONLY during restore' })
    await restoring
    expect(first.readyState).toBe(3)
    const second = sockets[1]
    second.receive({ type: 'connection_ack', sessionId: 'B' })
    first.receive({ type: 'note_updated', draftNote: 'A_ONLY late note' })
    first.receive({ type: 'discussion_response', text: 'A_ONLY late discussion' })
    expect(element('diagnosesInput').value).toBe('')
    expect(element('transcriptSummary').value).toBe('')
    expect(w.document.body.textContent).not.toContain('A_ONLY')
    expect(w.getFullNoteContent()).not.toContain('A_ONLY')
    expect(w.getFullNoteContent()).toContain(transcript)
    w.generateManagementPlan()
    if (transcript) expect(second.sent.at(-1).data.transcript).toBe(transcript)
    else expect(second.sent).toHaveLength(0)
    await w.saveCurrentSession()
    expect(JSON.stringify([writes, second.sent, w.buildSessionExportObject()])).not.toContain('A_ONLY')
    expect(writes[0].transcript).toBe(transcript)
  })

  it('round trips pasted fields, then sends the correction on regeneration and autosave', async () => {
    input('transcriptSummary', 'Original summary')
    input('diagnosesInput', 'Example diagnosis')
    expect(w.LegacyShell.setSaved).toHaveBeenLastCalledWith(false)
    await w.saveCurrentSession()
    expect(w.LegacyShell.setSaved).toHaveBeenLastCalledWith(true)
    expect(writes[0]).toMatchObject({ transcriptSummary: 'Original summary', rawTranscript: '', diagnoses: 'Example diagnosis' })
    records.set(1, writes[0])
    await w.loadSavedSession(1)
    expect(element('diagnosesInput').value).toBe('Example diagnosis')
    expect(element('transcriptSummary').value).toBe('Original summary')
    w.generateSOAPNote()
    input('transcriptSummary', 'Corrected summary')
    w.generateSOAPNote()
    expect(sockets.at(-1).sent.map(m => m.data.transcript)).toEqual(['Original summary', 'Corrected summary'])
    expect(w.getFullNoteContent()).toContain('Corrected summary')
    expect(w.getFullNoteContent()).not.toMatch(/Original summary|Generating SOAP/)
    await w.performAutosave()
    expect(writes.at(-1)).toMatchObject({ type: 'autosave', autosaveFor: 'transcription', transcript: 'Corrected summary', rawTranscript: '' })
  })

  it('keeps original dictation available after using an edited summary', async () => {
    records.set(1, { type: 'autosave', autosaveFor: 'transcription', transcript: 'Original dictation' })
    await w.loadSavedSession(1)
    input('transcriptSummary', 'Edited')
    w.generateSOAPNote()
    expect(w.buildSessionExportObject()).toMatchObject({ transcript: 'Edited', rawTranscript: 'Original dictation' })
    input('transcriptSummary', '')
    w.generateSOAPNote()
    expect(sockets.at(-1).sent.map(m => m.data.transcript)).toEqual(['Edited', 'Original dictation'])
    input('diagnosesInput', 'New field')
    await w.performAutosave()
    expect(writes.at(-1)).toMatchObject({ autosaveFor: 'transcription', diagnoses: 'New field' })
  })

  it.each([{ autosaveFor: 'chat' }, { mode: 'chat' }, {}])('recovers chat history and autosaves in the original mode %j', async fields => {
    const chatHistory = [{ role: 'user', content: 'Synthetic chat' }, { role: 'assistant', content: 'Synthetic reply' }]
    records.set(1, { type: 'autosave', ...fields, chatHistory })
    await w.loadSavedSession(1)
    expect(element('chatView').classList.contains('hidden')).toBe(false)
    expect(element('chatMessages').textContent).toContain('Synthetic reply')
    w.addChatMessage('Another reply', 'ai')
    await w.performAutosave()
    expect(writes.at(-1)).toMatchObject({ type: 'autosave', autosaveFor: 'chat', mode: 'chat' })
    expect(writes.at(-1).chatHistory).toHaveLength(3)
  })

  it('does not apply a slow restore or save indicator to a newer revision', async () => {
    let finish
    w.loadSessionFromStorage = () => new Promise(resolve => { finish = resolve })
    const first = w.loadSavedSession(1)
    w.beginNewTranscriptionSession()
    input('transcriptSummary', 'New version')
    finish({ type: 'transcription', transcript: 'Outdated' })
    expect(await first).toBe(false)
    expect(w.getFullNoteContent()).toContain('New version')
    const saving = w.saveCurrentSession()
    input('diagnosesInput', 'Even newer')
    await saving
    expect(w.LegacyShell.setSaved).toHaveBeenLastCalledWith(false)
    await w.performAutosave()
    expect(writes.at(-1).diagnoses).toBe('Even newer')
  })
})
