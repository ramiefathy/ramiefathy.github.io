import { expect, test } from '@playwright/test';
import { blockExternalRequests } from './helpers/network.js';

const route = '/apps/dermatology-scribe/index.html';
const testHarnessRoute = '/apps/dermatology-scribe/test-ui-enhancements.html';
const expectedDisclaimer = 'EDUCATIONAL / RESEARCH DRAFT — NOT FOR CLINICAL USE — VERIFY BEFORE CLINICAL APPLICATION';

async function installScribeMocks(page: import('@playwright/test').Page) {
  await blockExternalRequests(page);
  await page.addInitScript(() => {
    sessionStorage.setItem('dermascribe.sessionToken', 'synthetic-test-token');
    sessionStorage.setItem('dermascribe.websocketUrl', 'ws://localhost:8765');

    (window as any).__sockets = [];
    (window as any).__sent = [];
    (window as any).__protocols = [];
    (window as any).__recognitions = [];

    class SyntheticSocket {
      static OPEN = 1;
      static CONNECTING = 0;
      readyState = 1;
      onopen: any = null;
      onmessage: any = null;
      onclose: any = null;
      onerror: any = null;
      constructor(_url: string, protocols?: string | string[]) {
        (window as any).__protocols.push(protocols);
        (window as any).__sockets.push(this);
        queueMicrotask(() => this.onopen?.({}));
      }
      send(text: string) {
        (window as any).__sent.push(JSON.parse(text));
      }
      close() {
        this.readyState = 3;
      }
      emit(message: object) {
        this.onmessage?.({ data: JSON.stringify(message) });
      }
    }
    (window as any).WebSocket = SyntheticSocket;

    class SyntheticRecognition {
      continuous = false;
      interimResults = false;
      lang = 'en-US';
      onresult: any = null;
      onerror: any = null;
      onend: any = null;
      startCount = 0;
      stopCount = 0;
      abortCount = 0;
      constructor() {
        (window as any).__recognitions.push(this);
      }
      start() {
        this.startCount += 1;
      }
      stop() {
        this.stopCount += 1;
      }
      abort() {
        this.abortCount += 1;
      }
      emitResult(transcript: string, isFinal = true) {
        const result: any = [{ transcript }];
        result.isFinal = isFinal;
        this.onresult?.({ resultIndex: 0, results: [result] });
      }
      emitEnd() {
        this.onend?.();
      }
      emitError(error: string) {
        this.onerror?.({ error });
      }
    }
    (window as any).SpeechRecognition = SyntheticRecognition;
    (window as any).webkitSpeechRecognition = SyntheticRecognition;
  });
}

async function enterTranscriptionMode(page: import('@playwright/test').Page) {
  await page.goto(route, { waitUntil: 'networkidle' });
  await page.click('#startTranscriptionModeCard');
  await expect.poll(() => page.evaluate(() => (window as any).__sockets.length)).toBeGreaterThan(0);
  await page.evaluate(() => {
    const w = window as any;
    const resetId = w.__sent.filter((m: any) => m.type === 'start_new_session').at(-1).data.resetId;
    w.__sockets.at(-1).emit({ type: 'status', event: 'session_reset', resetId });
  });
}

test.describe('RAMIE Scribe remediation regressions', () => {
  test('offers ramie.v1 + ramie-auth.* subprotocols and preserves trailing speech after Stop', async ({ page }) => {
    await installScribeMocks(page);
    await enterTranscriptionMode(page);

    const protocols = await page.evaluate(() => (window as any).__protocols.at(-1));
    expect(Array.isArray(protocols)).toBe(true);
    expect(protocols[0]).toBe('ramie.v1');
    expect(protocols[1]).toMatch(/^ramie-auth\./);

    await page.click('#startBtn');
    // Duplicate start while already recording must be ignored.
    await page.evaluate(() => (window as any).startRecording());
    const startCount = await page.evaluate(() => (window as any).__recognitions.at(-1).startCount);
    expect(startCount).toBe(1);

    // Emit initial phrase, click Stop, then deliver trailing final utterance before onend.
    await page.evaluate(() => {
      const rec = (window as any).__recognitions.at(-1);
      rec.emitResult('Pruritic plaques on extensor elbows for', true);
    });
    await page.click('#stopBtn');
    await page.evaluate(() => {
      const rec = (window as any).__recognitions.at(-1);
      rec.emitResult('three months with silvery scale and nail pitting.', true);
      rec.emitEnd();
    });

    await expect(page.locator('#transcriptionOutput')).toContainText(
      'Pruritic plaques on extensor elbows for three months with silvery scale and nail pitting.'
    );
    const finalizeMessages = await page.evaluate(() =>
      (window as any).__sent.filter((m: any) => m.type === 'stop_finalize_recording')
    );
    expect(finalizeMessages.length).toBe(1);
    expect(finalizeMessages[0].data.transcript).toContain('silvery scale and nail pitting');

    // Unexpected browser onend without user Stop must notify clinician and reset Start/Stop buttons.
    await page.click('#startBtn');
    await page.evaluate(() => (window as any).__recognitions.at(-1).emitEnd());
    await expect(page.locator('.notification-warning')).toContainText('Dictation stopped by browser. Press Start to resume.');
    await expect(page.locator('#startBtn')).toBeVisible();
    await expect(page.locator('#stopBtn')).toBeHidden();

    // Error event resets recording UI cleanly with descriptive notification.
    await page.click('#startBtn');
    await page.evaluate(() => (window as any).__recognitions.at(-1).emitError('not-allowed'));
    await expect(page.locator('.notification-error')).toContainText('Microphone access denied.');
    await expect(page.locator('#startBtn')).toBeVisible();
    await expect(page.locator('#stopBtn')).toBeHidden();
  });

  test('correlates overlapping discussion_input requests by requestId and handles Escape on clear confirmation', async ({ page }) => {
    await installScribeMocks(page);
    await enterTranscriptionMode(page);

    await page.fill('#diagnosesInput', 'Psoriasis vulgaris vs eczematous dermatitis');
    await page.fill('#transcriptSummary', 'Well-demarcated erythematous plaques with silvery scale over extensor elbows for 3 months.');
    await page.click('#generatePlanBtn');
    await expect(page.locator('#managementPlanResult')).toContainText('Generating management plan via AI...');

    // Fire an overlapping chat discussion request while management plan is still pending.
    await page.evaluate(() => {
      const chatInput = document.getElementById('chatInput') as HTMLInputElement;
      chatInput.value = 'Check baseline TB screening before anti-IL-17?';
      (window as any).sendChatMessage();
    });

    const sentDiscussion = await page.evaluate(() =>
      (window as any).__sent.filter((m: any) => m.type === 'discussion_input')
    );
    expect(sentDiscussion.length).toBe(2);
    const planReq = sentDiscussion.find((m: any) => m.data.intent === 'management_plan');
    const chatReq = sentDiscussion.find((m: any) => !m.data.intent);
    expect(planReq.data.requestId).toBeTruthy();
    expect(chatReq.data.requestId).toBeTruthy();
    expect(chatReq.data.requestId).not.toBe(planReq.data.requestId);

    // Deliver chat reply first: must route to chat without overwriting pending management plan spinner.
    await page.evaluate((id) => {
      (window as any).__sockets.at(-1).emit({
        type: 'discussion_response',
        requestId: id,
        text: 'Baseline IGRA is recommended before initiating biologic therapy.'
      });
    }, chatReq.data.requestId);
    await expect(page.locator('#chatMessages')).toContainText('Baseline IGRA is recommended');
    await expect(page.locator('#managementPlanResult')).toContainText('Generating management plan via AI...');

    // Deliver management plan reply second: must route to management plan panel.
    await page.evaluate((id) => {
      (window as any).__sockets.at(-1).emit({
        type: 'discussion_response',
        requestId: id,
        intent: 'management_plan',
        text: '1. Topical clobetasol\n2. Dermatology follow-up in 4 weeks'
      });
    }, planReq.data.requestId);
    await expect(page.locator('#managementPlanResult')).toContainText('Topical clobetasol');
    await expect(page.locator('#managementPlanResult ul li')).toHaveCount(2);

    // Pressing Escape on long-transcript clear confirmation cancels without resetting encounter.
    await page.click('#startBtn');
    await page.evaluate(() => {
      const rec = (window as any).__recognitions.at(-1);
      rec.emitResult('Persistent chronic pruritic plaques involving dorsal knees and scalp over many months.', true);
    });
    const resetBefore = await page.evaluate(() =>
      (window as any).__sent.filter((m: any) => m.type === 'start_new_session').length
    );
    await page.click('#clearTranscriptBtn');
    await expect(page.locator('#confirmActionModal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#confirmActionModal')).toHaveCount(0);
    await expect(page.locator('#transcriptionOutput')).toContainText('Persistent chronic pruritic plaques');
    const resetAfter = await page.evaluate(() =>
      (window as any).__sent.filter((m: any) => m.type === 'start_new_session').length
    );
    expect(resetAfter).toBe(resetBefore);
  });

  test('never scrapes empty placeholders, attaches clinical disclaimers on exports, and groups markdown lists safely', async ({ page }) => {
    await installScribeMocks(page);
    await page.goto(route, { waitUntil: 'networkidle' });

    // Typing slash commands into #ramieCommandInput on landing page must not be swallowed.
    const cmdInput = page.locator('#ramieCommandInput');
    await expect(cmdInput).toBeVisible();
    await cmdInput.click();
    await cmdInput.pressSequentially('/soap');
    await expect(cmdInput).toHaveValue('/soap');

    await page.click('#startTranscriptionModeCard');
    await expect.poll(() => page.evaluate(() => (window as any).__sockets.length)).toBeGreaterThan(0);
    await page.evaluate(() => {
      const w = window as any;
      const resetId = w.__sent.filter((m: any) => m.type === 'start_new_session').at(-1).data.resetId;
      w.__sockets.at(-1).emit({ type: 'status', event: 'session_reset', resetId });
    });

    // On a clean encounter, getFullNoteContent() must return empty string rather than placeholder text.
    const emptyNote = await page.evaluate(() => (window as any).getFullNoteContent());
    expect(emptyNote).toBe('');

    // Verify formatBlockMarkdownSafe escapes raw HTML and groups contiguous list lines into <ul><li>.
    const renderedListHtml = await page.evaluate(() =>
      (window as any).formatBlockMarkdownSafe('<script>alert(1)</script>\n- First item\n- Second item')
    );
    expect(renderedListHtml).not.toContain('<script>');
    expect(renderedListHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(renderedListHtml).toContain('<ul class="mt-2"><li>First item</li><li>Second item</li></ul>');

    await page.evaluate(() => {
      (window as any).__sockets.at(-1).emit({
        type: 'note_updated',
        draftNote: 'Subjective: Pruritic elbow plaques.\nPlan:\n- Potent topical corticosteroid'
      });
    });

    const populated = await page.evaluate(() => (window as any).getFullNoteContent());
    expect(populated).toContain(expectedDisclaimer);
    expect(populated).toContain('Pruritic elbow plaques');

    for (const [fmt, ext] of [
      ['text', '.txt'],
      ['markdown', '.md'],
      ['html', '.html'],
      ['json', '.json']
    ] as const) {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.evaluate((f) => (window as any).exportNote(f), fmt)
      ]);
      expect(download.suggestedFilename().endsWith(ext)).toBe(true);
      const stream = await download.createReadStream();
      expect(stream).not.toBeNull();
      const chunks: Buffer[] = [];
      for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
      const content = Buffer.concat(chunks).toString('utf8');
      expect(content).toContain(expectedDisclaimer);
    }
  });

  test('test-ui-enhancements harness uses external script and carries noindex robots directive', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await blockExternalRequests(page);
    await page.goto(testHarnessRoute, { waitUntil: 'networkidle' });

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
    const inlineScripts = await page.locator('script:not([src])').count();
    expect(inlineScripts).toBe(0);
    expect(errors).toEqual([]);
  });

  test('preserves late speech results >1s after Stop via clock and ignores stale lower noteSeq', async ({ page }) => {
    await installScribeMocks(page);
    await page.clock.install();
    await enterTranscriptionMode(page);

    await page.click('#startBtn');
    await page.evaluate(() => {
      (window as any).__recognitions.at(-1).emitResult('Initial erythematous plaque on', true);
    });
    await page.click('#stopBtn');

    // Advance clock ~1s (well beyond 300ms): late final utterance before 3s timeout / onend must survive.
    await page.clock.runFor(1000);
    await page.evaluate(() => {
      const rec = (window as any).__recognitions.at(-1);
      rec.emitResult('dorsal hands with fine scale for six months.', true);
      rec.emitEnd();
    });

    await expect(page.locator('#transcriptionOutput')).toContainText(
      'Initial erythematous plaque on dorsal hands with fine scale for six months.'
    );
    const finalizeMessages = await page.evaluate(() =>
      (window as any).__sent.filter((m: any) => m.type === 'stop_finalize_recording')
    );
    expect(finalizeMessages.length).toBe(1);
    expect(finalizeMessages[0].data.transcript).toContain('fine scale for six months.');

    // Newer noteSeq=2 cannot be overwritten by stale noteSeq=1 arrival.
    await page.evaluate(() => {
      const sock = (window as any).__sockets.at(-1);
      sock.emit({ type: 'initial_generation_complete', noteSeq: 3, draftNote: 'NEWER_NOTE_V3', aiAnalysis: 'NEWER_DDX_V3' });
      sock.emit({ type: 'initial_generation_complete', noteSeq: 1, draftNote: 'STALE_NOTE_V1', aiAnalysis: 'STALE_DDX_V1' });
      sock.emit({ type: 'note_updated', noteSeq: 1, draftNote: 'STALE_REFINEMENT_V1' });
    });
    await expect(page.locator('#soapNoteOutput')).toContainText('NEWER_NOTE_V3');
    await expect(page.locator('#soapNoteOutput')).not.toContainText('STALE_');
    await expect(page.locator('#differentialOutput')).toContainText('NEWER_DDX_V3');

    // Reconnecting creates a fresh server session with note_seq starting at 1; lower noteSeq=2 must render after connection_ack.
    const beforeCount = await page.evaluate(() => (window as any).__sockets.length);
    await page.evaluate(() => {
      const w = window as any;
      w.__sockets.at(-1).close();
      w.connectWebSocket();
    });
    await expect.poll(() => page.evaluate(() => (window as any).__sockets.length)).toBe(beforeCount + 1);
    await page.evaluate(() => {
      const sock = (window as any).__sockets.at(-1);
      sock.emit({ type: 'connection_ack', sessionId: 'reconnected-session-2' });
      sock.emit({ type: 'initial_generation_complete', noteSeq: 2, draftNote: 'POST_RECONNECT_V2', aiAnalysis: 'POST_DDX_V2' });
    });
    await expect(page.locator('#soapNoteOutput')).toContainText('POST_RECONNECT_V2');
    await expect(page.locator('#differentialOutput')).toContainText('POST_DDX_V2');
  });
});
