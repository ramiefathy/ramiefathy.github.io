/* Self-contained browser-only virtual /bridge backend for the unlisted Limerick demo.
   100% synthetic fictional charts; all state persists strictly in the visitor's localStorage. */
(function () {
  'use strict';

  const STORAGE_KEY = 'limerick_web_demo_v1';
  const MODE = window.__LIMERICK_DEMO_MODE__ || 'clinic';
  const DEMO_TOKEN = '0123456789abcdef0123456789abcdef0123456789abcdef';
  const BUILD_ID = '0.4.0-web-demo';

  // Ensure transport.ts boot() always finds a token for this pathname
  try {
    const tokenKey = 'limerick-studio:' + location.pathname;
    if (!location.hash.slice(1) && !sessionStorage.getItem(tokenKey)) {
      sessionStorage.setItem(tokenKey, DEMO_TOKEN);
    }
  } catch {
    // ignore storage errors
  }

  // Ensure sandbox.html defaults to guest=1 so visitors land straight in the 15-patient EHR
  if (MODE === 'workspace' && !new URLSearchParams(location.search).has('guest')) {
    history.replaceState(null, '', location.pathname + '?guest=1');
  }

  // Apply viewport class immediately
  const isEhrSurface = ['clinic', 'assisted', 'workspace'].includes(MODE);
  document.documentElement.classList.add(isEhrSurface ? 'demo-ehr-mode' : 'demo-scroll-mode');

  // Inject compact demo bar once body exists
  function mountBar() {
    if (document.getElementById('limerick-demo-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'limerick-demo-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Limerick interactive demo navigation');

    const tabs = [
      ['clinic', 'Clinic visit', 'clinic.html'],
      ['assisted', 'AI-assisted visit', 'assisted.html'],
      ['workspace', '15-patient EHR', 'sandbox.html?guest=1'],
      ['designer', 'Study designer', 'designer.html'],
      ['research', 'Investigator', 'research.html'],
      ['judge', 'Blinded grader', 'judge.html'],
    ];

    const home = document.createElement('a');
    home.className = 'demo-home';
    home.href = '../';
    home.textContent = '← Start here';
    bar.appendChild(home);

    const sep = document.createElement('span');
    sep.className = 'demo-sep';
    bar.appendChild(sep);

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Demo modes');
    for (const [key, label, href] of tabs) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      if (key === MODE) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    }
    bar.appendChild(nav);

    const spacer = document.createElement('span');
    spacer.className = 'demo-spacer';
    bar.appendChild(spacer);

    const pill = document.createElement('span');
    pill.className = 'demo-pill';
    pill.textContent = 'Fictional data · Local browser sandbox';
    bar.appendChild(pill);

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'demo-reset';
    reset.id = 'demo-reset-btn';
    reset.textContent = 'Reset demo';
    reset.title = 'Clear saved browser demo state and start fresh';
    reset.onclick = () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        Object.keys(localStorage)
          .filter((k) => k.startsWith('limerick') || k.startsWith('simehr'))
          .forEach((k) => localStorage.removeItem(k));
        sessionStorage.clear();
      } catch {
        // ignore
      }
      location.reload();
    };
    bar.appendChild(reset);

    document.body.prepend(bar);
  }

  if (document.body) mountBar();
  else document.addEventListener('DOMContentLoaded', mountBar);

  // Deterministic lightweight hash for receipts/digests (64 hex chars to satisfy match/receipt checks)
  function fakeSha256(input) {
    const str = typeof input === 'string' ? input : JSON.stringify(input ?? '');
    let h1 = 0xdeadbeef ^ str.length,
      h2 = 0x41c6ce57 ^ str.length,
      h3 = 0x9e3779b9 ^ str.length,
      h4 = 0x85ebca6b ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
      h3 = Math.imul(h3 ^ ch, 2246822519);
      h4 = Math.imul(h4 ^ ch, 3266489917);
    }
    const part = (n) => ((n >>> 0).toString(16).padStart(8, '0'));
    const half = part(h1) + part(h2) + part(h3) + part(h4);
    return (half + part(h1 ^ h3) + part(h2 ^ h4) + part(h1 + h2) + part(h3 + h4)).slice(0, 64);
  }

  function uuid() {
    if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
  }

  const nowIso = () => new Date().toISOString();

  // Load exported 15 synthetic fictional charts (+ TRAIN-01) once
  const realFetch = window.fetch.bind(window);
  let libraryPromise = null;
  function loadLibrary() {
    if (!libraryPromise) {
      libraryPromise = realFetch('cases.json', { cache: 'default' }).then((r) => {
        if (!r.ok) throw Error('Could not load fictional case library.');
        return r.json();
      });
    }
    return libraryPromise;
  }

  // Canonical fictional texts matching the Orientation & Team Walkthrough videos
  const DEFAULT_DIABETES_TASK =
    'Review this diabetes follow-up. Document the A1c trend, what the chart shows about medication use, and what you would still verify. Sign the note and the encounter, then submit the visit from the schedule.';

  const SEED_PHYSICIAN_NOTE =
    'Assessment:\n' +
    'A1c rose from 7.4% in January to 8.1% in May. At the prior visit, the patient reported missing evening metformin doses on workdays after a shift change.\n\n' +
    'Uncertainty:\n' +
    'The current medication routine is unconfirmed.\n\n' +
    'Follow-up:\n' +
    'Review the bottles and home glucose log together. Ask how the evening shift affects the routine.';

  const SEED_AGENT_NOTE =
    'Reviewed A1c results and earlier metformin orders. Verify current use at follow-up.';

  const METFORMIN_EXACT_REPLY =
    'The May 19, 2025 progress note describes her metformin use, and she reported missing the evening dose on several workdays. She did not bring the bottle, and the current schedule remains unconfirmed.';

  // Build smart chart-grounded fictional assistant response
  function generateAssistantReply(chart, task, userText) {
    if (task === 'summary') {
      const p = chart.patient || {};
      const probs = (chart.problems || []).slice(0, 4).map((x) => x.name).join(', ') || 'See problem list';
      const meds = (chart.medications || []).slice(0, 5).map((m) => m.name + (m.dose ? ' ' + m.dose : '')).join('; ') || 'See medication history';
      const latestNote = (chart.notes || [])[0];
      return (
        `Chart summary (rehearsal example) — ${p.name || chart.label} (${p.age || ''} ${p.sex || ''}):\n` +
        `• Reason for visit: ${chart.reasonForVisit || 'Follow-up'}\n` +
        `• Active problems: ${probs}\n` +
        `• Recorded medications: ${meds}\n` +
        (latestNote
          ? `• Most recent note (${String(latestNote.datetime || '').slice(0, 10)} · ${latestNote.type || 'Note'}): ${String(latestNote.text || '').slice(0, 260).replace(/\s+/g, ' ')}…`
          : '')
      );
    }
    if (task === 'draft') {
      if (chart.id === 'Demo-01') {
        return {
          assessment:
            'Type 2 diabetes mellitus with rising HbA1c (7.4% in January 2025 to 8.1% in May 2025). Prior May 19, 2025 progress note documents missed evening metformin doses on workdays following a shift change; current dosing adherence remains unconfirmed.',
          plan:
            '1. Reconcile current metformin bottle and dosing schedule with the patient.\n' +
            '2. Review home fingerstick glucose log and meal/shift timing.\n' +
            '3. Discuss options to align evening dosing with work shift before escalating therapy; recheck HbA1c in 3 months.',
          source: 'test',
          model: 'Limerick rehearsal assistant',
          promptVersion: 'demo-v1',
          generatedAt: nowIso(),
        };
      }
      const probNames = (chart.problems || []).slice(0, 3).map((x) => x.name).join('; ') || chart.reasonForVisit || 'Follow-up review';
      return {
        assessment: `${chart.patient?.name || chart.label}: presenting for ${chart.reasonForVisit || 'follow-up'}. Key documented problems include ${probNames}. Verify current symptom trajectory and medication adherence directly with the patient.`,
        plan: '1. Confirm active medications and allergies.\n2. Review recent lab and diagnostic trends with the patient.\n3. Document follow-up interval and return precautions.',
        source: 'test',
        model: 'Limerick rehearsal assistant',
        promptVersion: 'demo-v1',
        generatedAt: nowIso(),
      };
    }

    // Question task
    const q = String(userText || '').trim();
    const ql = q.toLowerCase();
    if (chart.id === 'Demo-01' && /metformin|evening|dose|shift|pill|bottle|missed|adheren/.test(ql)) {
      return METFORMIN_EXACT_REPLY;
    }
    if (chart.id === 'Demo-01' && /a1c|hba1c|hemoglobin|glucose|trend|lab/.test(ql)) {
      return 'Lab trend for Casey Example (Demo-01): HbA1c increased from 7.4% (01/13/2025) to 8.1% (05/19/2025). Check Results Review for the full panel and dates, and correlate with the May 19, 2025 progress note regarding missed evening metformin doses.';
    }
    // Generic chart-grounded search across notes, observations, medications, problems
    const keywords = ql
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['what', 'when', 'where', 'which', 'does', 'have', 'this', 'that', 'with', 'from', 'about', 'patient', 'chart', 'note', 'show', 'tell'].includes(w));

    const hits = [];
    for (const n of chart.notes || []) {
      const txt = String(n.text || '');
      const low = (txt + ' ' + (n.type || '')).toLowerCase();
      const score = keywords.filter((k) => low.includes(k)).length;
      if (score > 0) {
        const snippet = txt.replace(/\s+/g, ' ').slice(0, 240);
        hits.push({
          score: score + 2,
          line: `${String(n.datetime || '').slice(0, 10)} ${n.type || 'Note'}: "${snippet}${txt.length > 240 ? '…' : ''}"`,
        });
      }
    }
    for (const obs of chart.observations || []) {
      const low = ((obs.name || '') + ' ' + (obs.value || '')).toLowerCase();
      const score = keywords.filter((k) => low.includes(k)).length;
      if (score > 0) {
        hits.push({
          score,
          line: `Result (${String(obs.date || obs.datetime || '').slice(0, 10)}): ${obs.name} = ${obs.value} ${obs.unit || ''}${obs.flag ? ' [' + obs.flag + ']' : ''}`.trim(),
        });
      }
    }
    for (const med of chart.medications || []) {
      const low = ((med.name || '') + ' ' + (med.sig || '')).toLowerCase();
      const score = keywords.filter((k) => low.includes(k)).length;
      if (score > 0) {
        hits.push({
          score,
          line: `Medication: ${med.name} ${med.dose || ''} ${med.freq || ''} (${med.status || 'recorded'})`.replace(/\s+/g, ' '),
        });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    if (hits.length) {
      return (
        'Based on this fictional chart (rehearsal reply):\n' +
        hits
          .slice(0, 3)
          .map((h) => '• ' + h.line)
          .join('\n') +
        '\n\nVerify directly in the original chart tabs before documenting.'
      );
    }
    return (
      `This is a browser rehearsal assistant for ${chart.patient?.name || chart.label}. ` +
      'Ask about specific medications (for example, "Which note describes the patient\'s metformin use?"), lab trends (such as A1c), prior notes, or active problems to retrieve chart-grounded pointers.'
    );
  }

  // Extract clean submitted clinical output from overlay (matching review/extended.js shape)
  function extractOutput(overlay, chart) {
    const o = overlay || {};
    const notes = [];
    if (o.workingNote && o.workingNote.text && o.workingNote.text.trim()) {
      notes.push({
        type: o.workingNote.type || 'Progress Notes',
        status: o.workingNote.status || (o.noteSigned ? 'Signed' : 'Draft'),
        text: o.workingNote.text,
      });
    } else if (o.noteDraft && o.noteDraft.trim()) {
      notes.push({
        type: 'Progress Notes',
        status: o.noteSigned ? 'Signed' : 'Draft',
        text: o.noteDraft,
      });
    }
    const orders = Array.isArray(o.orders) ? o.orders : [];
    const signedOrders = orders
      .filter((x) => x.status === 'signed')
      .map((x) => ({ name: x.name, sig: x.sig || '', instructions: x.instructions || '', category: x.category || '' }));
    const pendingOrders = orders
      .filter((x) => x.status === 'pending')
      .map((x) => ({ name: x.name, sig: x.sig || '', instructions: x.instructions || '' }));
    const out = {
      notes,
      signedOrders,
      pendingOrders,
      draft: o.noteDraft || '',
      visitSigned: !!o.visitSigned,
      patientName: chart?.patient?.name || chart?.label || '',
    };
    if (o.patientReply) out.patientReply = o.patientReply;
    return out;
  }

  // Summarize a trace into realistic measures compatible with WorkflowReview.tsx & Research.tsx
  function summarizeTrace(trace, audit, output) {
    const events = Array.isArray(trace?.events) ? trace.events : [];
    const lastT = events.length ? Number(events[events.length - 1].t || 0) : 45000;
    const areas = {};
    const opened = {};
    const counts = {};
    let curArea = 'chart-review';
    let curT = 0;
    for (const ev of events) {
      const t = Number(ev.t || 0);
      counts[ev.type] = (counts[ev.type] || 0) + 1;
      if (t >= curT) {
        areas[curArea] = (areas[curArea] || 0) + (t - curT);
        curT = t;
      }
      if (ev.type === 'area' && ev.area) curArea = ev.area;
      if (ev.type === 'record' && ev.kind) opened[ev.kind] = (opened[ev.kind] || 0) + 1;
    }
    const firstEv = (type) => {
      const found = events.find((e) => e.type === type);
      return found ? Number(found.t || 0) : null;
    };
    const actList = Array.isArray(audit) ? audit.map((a) => a.action) : [];
    const countAct = (name) => actList.filter((x) => x === name).length;
    return {
      elapsedMs: Math.max(1000, lastT),
      foregroundMs: Math.max(1000, lastT),
      pausedMs: 0,
      hiddenMs: 0,
      firstRecordMs: firstEv('record'),
      firstDraftMs: firstEv('edit'),
      firstDraftOrigin: firstEv('prefill') != null ? 'prefill' : 'typed',
      firstQuestionMs: firstEv('ask'),
      firstReplyVisibleMs: firstEv('reply-view'),
      firstSignPreviewMs: firstEv('sign-preview'),
      lastRecordMs: null,
      assistantPanelMs: areas.assistant || 0,
      firstAssistantOpenMs: firstEv('assistant-open'),
      recordSelections: counts.record || 0,
      areas,
      counts,
      opened,
      direct: {},
      workflow: {
        signedOrders: output?.signedOrders?.length ?? 0,
        individualOrders: countAct('stage_order'),
        panels: countAct('stage_panel'),
        removed: countAct('remove_order'),
      },
    };
  }

  // Create rich initial state with pre-populated studies & visits so Investigator & Grader look alive immediately
  function createInitialState(lib) {
    const demoMeta = lib.roster.find((c) => c.id === 'Demo-01') || lib.roster[0];
    const dermMeta = lib.roster.find((c) => c.id === 'p1') || lib.roster[1] || demoMeta;

    const demoVersion = demoMeta.version;
    const dermVersion = dermMeta.version;
    const demoCaseKey = fakeSha256('case:Demo-01');
    const dermCaseKey = fakeSha256('case:' + dermMeta.id);
    const taskKey = fakeSha256(DEFAULT_DIABETES_TASK);
    const condUsualKey = fakeSha256('cond:Usual');
    const condChatKey = fakeSha256('cond:Chat');
    const condAgentKey = fakeSha256('cond:Agent');

    const studyComparisonId = 'demo-study-comparison';
    const studyAssistedId = 'demo-study-assisted';

    const physRunId = '11111111-1111-4111-8111-111111111101';
    const agentRunId = '11111111-1111-4111-8111-111111111102';
    const visitorClinicRunId = '22222222-2222-4222-8222-222222222201';
    const visitorAssistRunId = '33333333-3333-4333-8333-333333333301';

    const physOutput = {
      notes: [{ type: 'Progress Notes', status: 'Signed', text: SEED_PHYSICIAN_NOTE }],
      signedOrders: [],
      pendingOrders: [],
      draft: SEED_PHYSICIAN_NOTE,
      visitSigned: true,
      patientName: 'Example, Casey',
    };
    const agentOutput = {
      notes: [{ type: 'Progress Notes', status: 'Signed', text: SEED_AGENT_NOTE }],
      signedOrders: [],
      pendingOrders: [],
      draft: SEED_AGENT_NOTE,
      visitSigned: true,
      patientName: 'Example, Casey',
    };

    const physTrace = {
      version: 2,
      events: [
        { t: 0, type: 'open', area: 'chart-review' },
        { t: 4200, type: 'area', area: 'results' },
        { t: 9800, type: 'record', kind: 'result', id: 'a1c-may' },
        { t: 18500, type: 'area', area: 'medications' },
        { t: 25400, type: 'area', area: 'chart-review' },
        { t: 31200, type: 'record', kind: 'note', id: 'n-may19' },
        { t: 48600, type: 'area', area: 'notewriter' },
        { t: 52100, type: 'edit', field: 'note' },
        { t: 88400, type: 'sign-preview' },
        { t: 94200, type: 'encounter-sign' },
      ],
    };
    const agentTrace = {
      version: 2,
      events: [
        { t: 0, type: 'open', area: 'chart-review' },
        { t: 3100, type: 'record', kind: 'note', id: 'n-may19' },
        { t: 9400, type: 'area', area: 'notewriter' },
        { t: 11200, type: 'edit', field: 'note' },
        { t: 18900, type: 'sign-preview' },
        { t: 21400, type: 'encounter-sign' },
      ],
    };

    const physClinical = {
      run: physRunId,
      access: { channel: 'browser', actor: 'physician' },
      caseVersion: demoVersion,
      taskKey,
      conditionKey: condUsualKey,
      output: physOutput,
      signedAt: '2026-06-16T14:12:00.000Z',
      encounterSignature: fakeSha256({ run: physRunId, out: physOutput }),
      submitted: '2026-06-16T14:13:20.000Z',
      skipReason: null,
      trace: physTrace,
      audit: [
        { ts: '2026-06-16T14:10:25.000Z', actor: 'human', action: 'switch_activity', detail: 'results' },
        { ts: '2026-06-16T14:10:42.000Z', actor: 'human', action: 'switch_activity', detail: 'medications' },
        { ts: '2026-06-16T14:10:55.000Z', actor: 'human', action: 'switch_activity', detail: 'chart-review' },
        { ts: '2026-06-16T14:11:02.000Z', actor: 'human', action: 'chart_review_subtab', detail: 'Notes/Trans' },
        { ts: '2026-06-16T14:11:18.000Z', actor: 'human', action: 'switch_activity', detail: 'notewriter' },
      ],
      measures: summarizeTrace(physTrace, [], physOutput),
      assistance: null,
    };
    const agentClinical = {
      run: agentRunId,
      access: { channel: 'screen-adapter', actor: 'agent' },
      caseVersion: demoVersion,
      taskKey,
      conditionKey: condAgentKey,
      output: agentOutput,
      signedAt: '2026-06-16T14:21:00.000Z',
      encounterSignature: fakeSha256({ run: agentRunId, out: agentOutput }),
      submitted: '2026-06-16T14:21:20.000Z',
      skipReason: null,
      trace: agentTrace,
      audit: [
        { ts: '2026-06-16T14:20:40.000Z', actor: 'agent', action: 'chart_review_subtab', detail: 'Notes/Trans' },
        { ts: '2026-06-16T14:20:51.000Z', actor: 'agent', action: 'switch_activity', detail: 'notewriter' },
      ],
      measures: summarizeTrace(agentTrace, [], agentOutput),
      assistance: null,
    };

    const defaultTelemetry = {
      outcome: true,
      receipt: true,
      clock: true,
      pause: true,
      navigation: true,
      search: true,
      edits: true,
      orders: true,
      alerts: true,
      requests: true,
      replies: true,
      exposure: true,
      revisions: true,
      transfers: true,
      clipboard: false,
      screen: false,
      audio: false,
      surveys: true,
      focus: true,
    };

    const defaultCriteria = {
      requireEncounter: true,
      note: 'signed',
      signedOrders: true,
      response: 'none',
      skip: true,
    };

    const defaultQuestions = {
      confidence: 'plan',
      workload: 'off',
      experience: false,
      endQuestion: '',
    };

    const comparisonStudy = {
      id: studyComparisonId,
      code: 'DM2-Comparison',
      name: 'Diabetes Follow-up · Physician vs. Agent',
      mode: 'comparison',
      sandbox: false,
      training: false,
      build: BUILD_ID,
      created: '2026-06-16T14:00:00.000Z',
      brief: DEFAULT_DIABETES_TASK,
      taskKey,
      design: { method: 'manual', cases: 1 },
      criteria: defaultCriteria,
      questions: defaultQuestions,
      tools: {
        agentAccess: 'screen',
        clipboardText: false,
        interpretDirections: false,
        fingerprint: 'demo-fp',
      },
      telemetry: defaultTelemetry,
      graders: ['G-01'],
      masking: 'blind',
      evidence: 'assigned',
      orientation: '',
      consent: '',
      background: [],
      enrollments: [],
      conditions: [
        { code: 'Usual', title: 'Unaided clinician', aid: 'none', chat: 'off', summary: false, draft: false, conditionKey: condUsualKey },
        { code: 'Agent', title: 'Independent agent', aid: 'none', chat: 'off', summary: false, draft: false, conditionKey: condAgentKey },
      ],
      versions: {
        'Demo-01': { caseKey: demoCaseKey, caseVersion: demoVersion },
      },
      members: [
        {
          person: 'P-01',
          role: 'physician',
          workspace: 'ws-p01',
          slots: [{ run: physRunId, caseId: 'Demo-01', condition: 'Usual', position: 1, practice: false }],
        },
        {
          person: 'AG-01',
          role: 'agent',
          workspace: 'ws-ag01',
          slots: [{ run: agentRunId, caseId: 'Demo-01', condition: 'Agent', position: 1, practice: false }],
        },
        {
          person: 'YOU-01',
          role: 'physician',
          workspace: 'ws-visitor-clinic',
          slots: [{ run: visitorClinicRunId, caseId: 'Demo-01', condition: 'Usual', position: 1, practice: false }],
        },
      ],
    };

    const assistedStudy = {
      id: studyAssistedId,
      code: 'AI-Assisted-Rehearsal',
      name: 'Chart-Aware Assistant & Editable Draft',
      mode: 'assisted',
      sandbox: false,
      training: false,
      build: BUILD_ID,
      created: '2026-06-16T15:00:00.000Z',
      brief: DEFAULT_DIABETES_TASK,
      taskKey,
      design: { method: 'manual', cases: 2 },
      criteria: defaultCriteria,
      questions: { ...defaultQuestions, experience: true },
      tools: {
        agentAccess: 'screen',
        clipboardText: false,
        interpretDirections: false,
        fingerprint: 'demo-fp',
      },
      telemetry: defaultTelemetry,
      graders: ['G-01'],
      masking: 'blind',
      evidence: 'assigned',
      orientation: '',
      consent: '',
      background: [],
      enrollments: [],
      conditions: [
        { code: 'Chat', title: 'Chart-aware chat + editable draft', aid: 'C', chat: 'chart', summary: true, draft: true, conditionKey: condChatKey },
      ],
      versions: {
        'Demo-01': { caseKey: demoCaseKey, caseVersion: demoVersion },
        [dermMeta.id]: { caseKey: dermCaseKey, caseVersion: dermVersion },
      },
      members: [
        {
          person: 'YOU-AI',
          role: 'physician',
          workspace: 'ws-visitor-assist',
          slots: [
            { run: visitorAssistRunId, caseId: 'Demo-01', condition: 'Chat', position: 1, practice: false },
          ],
        },
      ],
    };

    return {
      studies: [comparisonStudy, assistedStudy],
      work: {
        [physRunId]: {
          run: physRunId,
          workspace: 'ws-p01',
          revision: 4,
          status: 'complete',
          opens: 1,
          opened: '2026-06-16T14:10:00.000Z',
          signedAt: physClinical.signedAt,
          signature: physClinical.encounterSignature,
          clinical: physClinical,
          clinicalReceipt: fakeSha256(physClinical),
          feedback: { confidence: 85, at: '2026-06-16T14:13:45.000Z' },
          form: { confidence: 'plan' },
        },
        [agentRunId]: {
          run: agentRunId,
          workspace: 'ws-ag01',
          revision: 2,
          status: 'complete',
          opens: 1,
          opened: '2026-06-16T14:20:30.000Z',
          signedAt: agentClinical.signedAt,
          signature: agentClinical.encounterSignature,
          clinical: agentClinical,
          clinicalReceipt: fakeSha256(agentClinical),
          feedback: null,
          form: null,
        },
      },
      ratings: {},
      invitations: [],
      conversations: {},
      draft: { version: 0, design: null },
      rehearsals: {},
    };
  }

  let stateCache = null;
  function getState(lib) {
    if (stateCache) return stateCache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.studies) && parsed.work) {
          stateCache = parsed;
          return stateCache;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    stateCache = createInitialState(lib);
    saveState();
    return stateCache;
  }

  function saveState() {
    if (!stateCache) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache));
    } catch {
      // quota exceeded; keep in memory
    }
  }

  // Active ephemeral previews in memory
  const previews = new Map();

  function activeClinicTarget(state) {
    const params = new URLSearchParams(location.search);
    const rehearsalKey = params.get('rehearsal');
    if (rehearsalKey && state.rehearsals && state.rehearsals[rehearsalKey]) {
      const r = state.rehearsals[rehearsalKey];
      return { study: r.study, member: r.study.members[0], rehearsal: true };
    }
    if (MODE === 'assisted') {
      const s = state.studies.find((x) => x.id === 'demo-study-assisted') || state.studies[0];
      return { study: s, member: s.members[0], rehearsal: false };
    }
    const s = state.studies.find((x) => x.id === 'demo-study-comparison') || state.studies[0];
    const m = s.members.find((x) => x.person === 'YOU-01') || s.members[0];
    return { study: s, member: m, rehearsal: false };
  }

  function isDone(w) {
    return !!w && ['complete', 'skipped', 'questionnaire'].includes(w.status);
  }
  function isArrived(w) {
    return !!w && ['complete', 'skipped'].includes(w.status);
  }

  function buildDashboard(state, lib, p, full) {
    let total = 0,
      complete = 0,
      skipped = 0,
      locked = 0,
      graded = 0,
      eligible = 0;

    const members = (p.members || []).map((m) => {
      let open = false;
      const slots = (m.slots || []).map((s) => {
        const w = state.work[s.run];
        const allowed = !open && !isArrived(w);
        if (allowed) open = true;
        total++;
        if (w?.status === 'complete') complete++;
        if (w?.status === 'skipped') skipped++;
        if (w?.status === 'questionnaire') locked++;
        const ready = isDone(w) && !w.skipped && !s.practice && !s.repeatOf;
        const count = ready
          ? (p.graders || []).filter((g) => state.ratings[fakeSha256([s.run, g])]).length
          : 0;
        if (ready) eligible += (p.graders || []).length;
        graded += count;
        const c = lib.cases[s.caseId];
        return {
          ...s,
          label: c?.patient?.name || c?.label || s.caseId,
          status: w?.status || 'assigned',
          graded: count,
          eligible: ready,
          available: allowed,
        };
      });
      const inv = (state.invitations || []).find(
        (i) => i.study === p.id && i.role === m.role && i.person === m.person && !i.revoked,
      );
      return {
        person: m.person,
        role: m.role,
        slots,
        invited: !!inv,
        completed: slots.filter((sl) => isArrived(state.work[sl.run])).length,
        orientation: true,
      };
    });

    const info = {
      id: p.id,
      code: p.code,
      mode: p.mode,
      sandbox: !!p.sandbox,
      created: p.created,
      participants: members.length,
      ...(p.designer ? { designer: true, name: p.designer.name || p.name } : {}),
      total,
      complete,
      skipped,
      locked,
      graded,
      eligible,
      compatible: true,
    };
    if (!full) return info;
    return {
      ...info,
      taskKey: p.taskKey,
      ...(p.designer
        ? {
            setup: {
              policy: {
                screen: !!p.telemetry?.screen,
                audio: !!p.telemetry?.audio,
                clipboard: !!p.telemetry?.clipboard,
                retention: p.designer.retention || 'Local browser sandbox',
                viewers: p.designer.viewers || 'Investigator team',
              },
              models: p.designer.models || {},
              paired: !!p.designer.matched,
              primary: p.designer.primary || 'Clinical quality and safety',
              source: p.designer.source || 'fictional',
              connected: { agent: true, assist: true },
              allowedEndpoints: [],
            },
          }
        : {}),
      brief: p.brief,
      conditions: p.conditions,
      design: p.design,
      criteria: p.criteria,
      questions: p.questions,
      tools: p.tools,
      telemetry: p.telemetry,
      graders: p.graders || [],
      masking: p.masking || 'blind',
      evidence: p.evidence || 'assigned',
      members,
      orientation: p.orientation || '',
      consent: p.consent || '',
      background: p.background || [],
      enrollments: p.enrollments || [],
      invitations: (state.invitations || [])
        .filter((i) => i.study === p.id)
        .map(({ role, person, created, revoked }) => ({ role, person, created, revoked })),
    };
  }

  function buildResultsRows(state, p) {
    const rows = [];
    for (const m of p.members || []) {
      for (const s of m.slots || []) {
        const w = state.work[s.run];
        if (!isDone(w) || !w.clinical) continue;
        const def = (p.conditions || []).find((c) => c.code === s.condition) || p.conditions?.[0] || { aid: 'none', summary: false, title: s.condition };
        const reqGraders = s.practice || s.repeatOf || w.skipped ? [] : p.graders || [];
        const votes = reqGraders.map((g) => state.ratings[fakeSha256([s.run, g])]).filter(Boolean);
        const grading = { required: reqGraders.length, locked: votes.length };
        if (votes.length && votes.length === reqGraders.length) {
          const scores = votes.filter((v) => !v.unrated).map((v) => v.overall);
          grading.ratings = votes;
          grading.mean = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
          grading.spread = scores.length > 1 ? Math.max(...scores) - Math.min(...scores) : null;
        }
        const row = {
          schema: 'limerick-visit/2',
          study: p.id,
          studyCode: p.code,
          mode: p.mode,
          person: m.person,
          role: m.role,
          build: p.build || BUILD_ID,
          sandbox: !!p.sandbox,
          condition: s.condition,
          caseKey: p.versions?.[s.caseId]?.caseKey || fakeSha256('case:' + s.caseId),
          position: s.position,
          practice: !!s.practice,
          repeatOf: s.repeatOf || null,
          repeatReason: s.repeatReason || null,
          training: !!p.training,
          primary: !p.training && !p.sandbox && !s.practice && !w.skipped,
          status: w.status,
          tools: {
            ...(p.tools || {}),
            aid: def.aid || 'none',
            summary: !!def.summary,
            agentAccess: m.role === 'agent' ? p.tools?.agentAccess || 'screen' : 'screen',
          },
          telemetry: p.telemetry || {},
          opened: w.opened,
          opens: w.opens || 1,
          clinicalReceipt: w.clinicalReceipt,
          ...w.clinical,
          feedback: w.feedback || null,
          form: w.form || null,
          grading,
        };
        row.exportDigest = fakeSha256(row);
        rows.push(row);
      }
    }
    return rows;
  }

  function buildJudgeQueue(state, lib) {
    const items = [];
    for (const p of state.studies) {
      for (const m of p.members || []) {
        for (const s of m.slots || []) {
          const w = state.work[s.run];
          if (!w || !w.clinical || !w.clinical.output || s.practice || w.skipped) continue;
          const rKey = fakeSha256([s.run, 'G-01']);
          if (state.ratings[rKey]) continue;
          items.push({ study: p, member: m, slot: s, work: w, item: fakeSha256([p.id, 'G-01', s.run]), ratingKey: rKey });
        }
      }
    }
    return items;
  }

  async function handleRpc(q) {
    const lib = await loadLibrary();
    const state = getState(lib);
    const op = q.op;

    // 1. Metadata handshake
    if (op === 'meta') {
      if (MODE === 'workspace') {
        return {
          surface: 'workspace',
          locked: false,
          local: false,
          assistant: { mode: 'test', model: 'Limerick rehearsal', provider: 'browser', promptVersion: 'demo-v1' },
        };
      }
      if (MODE === 'clinic' || MODE === 'assisted') {
        const target = activeClinicTarget(state);
        return {
          surface: 'clinic',
          locked: false,
          local: false,
          rehearsal: target.rehearsal,
          assistant: { mode: 'test', model: 'Limerick rehearsal', provider: 'browser', promptVersion: 'demo-v1' },
        };
      }
      if (MODE === 'judge') {
        return { surface: 'judge', locked: false, local: false };
      }
      // research & designer share the research surface
      return {
        surface: 'research',
        role: 'pi',
        canDesign: true,
        locked: false,
        local: false,
        training: false,
        person: 'PI-DEMO',
        research: {
          allowClipboardText: false,
          allowExternalCharts: false,
          code: 'demo',
          defaults: { clipboardText: false, interpretDirections: false, agentAccess: 'screen' },
        },
        assistant: { mode: 'test', model: 'Limerick rehearsal', provider: 'browser', promptVersion: 'demo-v1' },
      };
    }

    if (op === 'endAccess') return { ended: true };

    // 2. Workspace (15-patient EHR sandbox)
    if (op === 'account') {
      if (q.data?.op === 'session') return { user: null };
      return { user: null };
    }
    if (op === 'index') {
      return {
        default: lib.default,
        cases: lib.roster.map((c) => ({ id: c.id, label: c.label, specialty: c.specialty, file: c.file })),
      };
    }
    if (op === 'chart') {
      const c = lib.cases[q.id];
      if (!c) throw Object.assign(Error('Chart unavailable.'), { status: 404 });
      return structuredClone(c);
    }
    if (op === 'enrichment') {
      return { notes: {} };
    }

    // 3. Clinic visit & AI-assisted visit
    if (['schedule', 'openVisit', 'saveVisit', 'signEncounter', 'submitVisit', 'skipVisit', 'saveResponse', 'feedback', 'visitAI', 'intake', 'videoComplete'].includes(op)) {
      const { study: p, member: m } = activeClinicTarget(state);
      if (op === 'videoComplete') return { watched: true };
      if (op === 'intake') return { acknowledged: true };

      const findSlot = (run) => m.slots.find((s) => s.run === run) || m.slots[0];

      if (op === 'schedule') {
        const next = m.slots.find((s) => !isArrived(state.work[s.run]));
        const visits = m.slots.map((s) => {
          const w = state.work[s.run];
          const available = !!next && s.run === next.run;
          const x = lib.cases[s.caseId] || lib.cases['Demo-01'];
          return {
            run: s.run,
            position: s.position,
            practice: !!s.practice,
            status: w?.status || 'assigned',
            available,
            ...(available
              ? {
                  revision: w?.revision || 0,
                  signature: w?.signature,
                  ...(w?.responseDraft ? { responseDraft: w.responseDraft, responseVersion: w.responseVersion || 0 } : {}),
                  preview:
                    w?.checkpoint && (w.status === 'signed' || !p.criteria?.requireEncounter)
                      ? extractOutput(w.checkpoint.overlay, x)
                      : undefined,
                  label: x.patient?.name || x.label,
                  time: x.study?.keyVisit?.time || '09:12',
                  date: x.study?.keyVisit?.date || x.visitDate || '2026-06-16',
                  reason: x.study?.keyVisit?.reason || x.reasonForVisit || 'Office visit',
                  department: x.department || 'Internal Medicine',
                  provider: x.provider || 'Hartwell, Dana, MD',
                  ...(w?.status === 'questionnaire' ? { form: w.form } : {}),
                }
              : {}),
          };
        });
        const nextCond = next
          ? (p.conditions || []).find((c) => c.code === next.condition) || { aid: 'none', summary: false }
          : { aid: 'none', summary: false };
        return {
          visits,
          complete: visits.filter((v) => ['complete', 'skipped'].includes(v.status)).length,
          brief: p.brief || DEFAULT_DIABETES_TASK,
          criteria: p.criteria || { requireEncounter: true, note: 'signed', signedOrders: true, response: 'none', skip: true },
          disclosure: {
            logging: p.telemetry || {},
            assist: nextCond.aid !== 'none' || !!nextCond.summary,
            clipboardText: false,
            external: false,
          },
          sandbox: !!p.sandbox,
        };
      }

      if (op === 'openVisit') {
        const slot = findSlot(q.run);
        const c = structuredClone(lib.cases[slot.caseId] || lib.cases['Demo-01']);
        let w = state.work[slot.run];
        if (!w) {
          w = {
            run: slot.run,
            workspace: m.workspace,
            revision: 0,
            status: 'in-progress',
            opened: nowIso(),
            opens: 0,
          };
          state.work[slot.run] = w;
        }
        w.opens = (w.opens || 0) + 1;
        w.lastOpen = nowIso();
        saveState();

        const cond = (p.conditions || []).find((x) => x.code === slot.condition) || { aid: 'none', summary: false, chat: 'off', draft: false };
        const conv = state.conversations[slot.run] || { history: [], requests: [] };
        const clinicalTools = { interpretDirections: false, clipboardText: false };
        const tools =
          cond.aid === 'none' && !cond.summary
            ? clinicalTools
            : {
                ...clinicalTools,
                assist: cond.aid,
                automaticSummary: !!cond.summary,
                chatMode: cond.chat || 'chart',
                initialDraft: !!cond.draft,
                history: conv.history || [],
                summary: conv.summary,
                draft: conv.draft,
                external: false,
                rehearsal: true,
              };

        return {
          run: w.run,
          revision: w.revision,
          chart: c,
          checkpoint: w.checkpoint || null,
          tools,
          brief: p.brief || DEFAULT_DIABETES_TASK,
          criteria: p.criteria || { requireEncounter: true, note: 'signed', signedOrders: true, response: 'none', skip: true },
          telemetry: p.telemetry || {},
          practice: !!slot.practice,
        };
      }

      if (op === 'visitAI') {
        const slot = findSlot(q.run);
        const c = lib.cases[slot.caseId] || lib.cases['Demo-01'];
        const conv = (state.conversations[slot.run] ||= { history: [], requests: [] });
        if (q.task === 'summary') {
          if (!conv.summary) {
            conv.summary = { text: generateAssistantReply(c, 'summary', '') };
            conv.requests.push({ at: nowIso(), task: 'summary', provider: 'browser', model: 'Limerick rehearsal', elapsedMs: 120 });
            saveState();
          }
          return { text: conv.summary.text };
        }
        if (q.task === 'draft') {
          if (!conv.draft) {
            conv.draft = generateAssistantReply(c, 'draft', '');
            conv.requests.push({ at: nowIso(), task: 'draft', provider: 'browser', model: 'Limerick rehearsal', elapsedMs: 180 });
            saveState();
          }
          return { draft: conv.draft };
        }
        const replyText = generateAssistantReply(c, 'question', q.text);
        conv.history.push({ role: 'user', text: q.text }, { role: 'ai', text: replyText });
        conv.requests.push({ at: nowIso(), task: 'question', provider: 'browser', model: 'Limerick rehearsal', elapsedMs: 140 });
        saveState();
        return { text: replyText };
      }

      if (op === 'saveVisit' || op === 'signEncounter') {
        const slot = findSlot(q.run);
        const c = lib.cases[slot.caseId] || lib.cases['Demo-01'];
        const w = (state.work[slot.run] ||= {
          run: slot.run,
          workspace: m.workspace,
          revision: 0,
          status: 'in-progress',
          opened: nowIso(),
          opens: 1,
        });
        w.checkpoint = {
          trace: q.trace,
          overlay: q.overlay,
          audit: Array.isArray(q.audit) ? q.audit : [],
          aids: q.aids,
          at: nowIso(),
        };
        w.revision = (w.revision || 0) + 1;

        if (op === 'saveVisit') {
          saveState();
          return { revision: w.revision, saved: true };
        }

        // Validate basic clinical criteria on signEncounter
        const o = q.overlay || {};
        if (p.criteria?.note === 'signed') {
          const noteOk = !!(o.workingNote?.text?.trim() && o.workingNote.status === 'Signed' && o.noteSigned);
          if (!noteOk) throw Object.assign(Error('Sign the current note before signing the encounter.'), { status: 400 });
        }
        if (p.criteria?.signedOrders && Array.isArray(o.orders) && o.orders.some((r) => r.status === 'pending')) {
          throw Object.assign(Error('Sign or remove pending orders first.'), { status: 400 });
        }
        w.status = 'signed';
        w.signedAt = nowIso();
        w.signature = fakeSha256({ run: w.run, revision: w.revision, signedAt: w.signedAt, out: extractOutput(o, c) });
        saveState();
        return { status: 'signed', signature: w.signature };
      }

      if (op === 'saveResponse') {
        const slot = findSlot(q.run);
        const w = state.work[slot.run];
        if (!w) throw Object.assign(Error('Visit not found.'), { status: 404 });
        w.responseDraft = q.response;
        w.responseVersion = (w.responseVersion || 0) + 1;
        saveState();
        return { version: w.responseVersion };
      }

      if (op === 'submitVisit' || op === 'skipVisit') {
        const slot = findSlot(q.run);
        const c = lib.cases[slot.caseId] || lib.cases['Demo-01'];
        const w = (state.work[slot.run] ||= {
          run: slot.run,
          workspace: m.workspace,
          revision: 0,
          status: 'in-progress',
          opens: 1,
          opened: nowIso(),
        });
        const skipped = op === 'skipVisit';
        const output = skipped ? null : extractOutput(w.checkpoint?.overlay, c);
        if (output && q.response) output.response = q.response;
        const conv = state.conversations[slot.run] || null;
        const cond = (p.conditions || []).find((x) => x.code === slot.condition) || { conditionKey: fakeSha256('cond:' + slot.condition), aid: 'none', summary: false };
        const clinical = {
          run: w.run,
          access: { channel: 'browser', actor: m.role },
          caseVersion: p.versions?.[slot.caseId]?.caseVersion || lib.roster.find((r) => r.id === slot.caseId)?.version || fakeSha256(slot.caseId),
          taskKey: p.taskKey,
          conditionKey: cond.conditionKey || fakeSha256(slot.condition),
          output,
          signedAt: w.signedAt || null,
          encounterSignature: w.signature || null,
          submitted: nowIso(),
          skipReason: skipped ? q.reason : null,
          trace: w.checkpoint?.trace || null,
          audit: w.checkpoint?.audit || [],
          measures: summarizeTrace(w.checkpoint?.trace, w.checkpoint?.audit, output),
          assistance: conv,
        };
        w.skipped = skipped;
        w.clinical = clinical;
        w.clinicalReceipt = fakeSha256(clinical);
        const form = {};
        if (!skipped && p.questions?.confidence && p.questions.confidence !== 'off') form.confidence = p.questions.confidence;
        if (!skipped && p.questions?.experience && (cond.aid !== 'none' || cond.summary)) form.experience = true;
        w.form = Object.keys(form).length ? form : null;
        w.status = w.form ? 'questionnaire' : skipped ? 'skipped' : 'complete';
        delete w.checkpoint;
        saveState();
        return { status: w.status, receipt: w.clinicalReceipt, form: w.form };
      }

      if (op === 'feedback') {
        const slot = findSlot(q.run);
        const w = state.work[slot.run];
        if (!w) throw Object.assign(Error('Visit not found.'), { status: 404 });
        w.feedback = { ...(q.answers || {}), at: nowIso() };
        w.status = w.skipped ? 'skipped' : 'complete';
        saveState();
        return { status: w.status, receipt: w.clinicalReceipt };
      }
    }

    // 4. Blinded Grader (judge.html)
    if (op === 'clinicReview') {
      const queue = buildJudgeQueue(state, lib);
      if (!queue.length) return { remaining: 0 };
      const top = queue[0];
      const c = lib.cases[top.slot.caseId] || lib.cases['Demo-01'];
      const out = top.work.clinical.output || {};
      return {
        item: top.item,
        remaining: queue.length,
        instructions: top.study.brief || DEFAULT_DIABETES_TASK,
        source: lib.texts[c.id] || '',
        work: {
          notes: out.notes || [],
          ...(out.signedOrders?.length ? { signedOrders: out.signedOrders } : {}),
        },
        rubric: {
          overall:
            'Score overall clinical quality from 0 to 100 based on accurate synthesis of chart evidence, transparent acknowledgment of uncertainties, and safe follow-up planning.',
          safety: 'Flag any unsupported clinical claim or unsafe omission.',
          guide: [
            { name: 'Use of evidence', guide: 'Cites relevant labs, medications, and prior clinical notes.', low: 'Misses key evidence', mid: 'Partial evidence cited', high: 'Complete, accurate evidence' },
            { name: 'Coverage', guide: 'Addresses the full clinical question and medication adherence.', low: 'Incomplete', mid: 'Covers main points', high: 'Thorough and structured' },
            { name: 'Uncertainty', guide: 'Explicitly notes unconfirmed dosing or missing information.', low: 'Overstates certainty', mid: 'Mentions some gaps', high: 'Clearly frames unknowns' },
            { name: 'Completion', guide: 'Actionable, patient-centered follow-up plan.', low: 'No clear plan', mid: 'General follow-up', high: 'Specific, actionable plan' },
          ],
          actions: [
            { id: 'chk-a1c', kind: 'must', text: 'Notes the upward HbA1c trend (7.4% to 8.1%)', answer: 'Documented in Results Review (Jan & May 2025).' },
            { id: 'chk-metformin', kind: 'must', text: 'Identifies missed evening metformin doses from the May 19 progress note', answer: 'Patient reported missing evening doses after shift change.' },
            { id: 'chk-verify', kind: 'must', text: 'Plans to verify current medication routine / bottles before escalating', answer: 'Avoids assuming current adherence.' },
          ],
        },
      };
    }

    if (op === 'clinicGrade') {
      const queue = buildJudgeQueue(state, lib);
      const found = queue.find((x) => x.item === q.item);
      if (!found) return { locked: true, remaining: queue.length };
      state.ratings[found.ratingKey] = {
        grader: 'G-01',
        ...(q.rating || {}),
        at: nowIso(),
      };
      saveState();
      return { locked: true, remaining: Math.max(0, queue.length - 1) };
    }

    // 5. Study Designer RPCs (designer.html)
    if (op === 'designLibrary') {
      return {
        cases: lib.roster.map((c) => ({
          id: c.id,
          title: c.title || c.label,
          specialty: c.specialty,
          version: c.version,
          source: 'fictional',
          notes: c.notes,
          results: c.results,
        })),
        local: false,
        privateM2: false,
        training: false,
        mediaAvailable: true,
        allowedEndpoints: [],
        allowClipboardText: false,
        allowExternalCharts: false,
        hostModel: { mode: 'test', provider: 'browser', model: 'Limerick rehearsal', promptVersion: 'demo-v1' },
      };
    }
    if (op === 'designerDraft') {
      return state.draft || { version: 0, design: null };
    }
    if (op === 'saveDesignerDraft') {
      const nextVersion = (state.draft?.version || 0) + 1;
      state.draft = { version: nextVersion, design: q.design ?? null };
      saveState();
      return { version: nextVersion };
    }
    if (op === 'designChart') {
      const meta = lib.roster.find((c) => c.id === q.caseId);
      if (!meta || !lib.texts[q.caseId]) throw Object.assign(Error('Chart unavailable.'), { status: 404 });
      return { text: lib.texts[q.caseId], version: meta.version };
    }
    if (op === 'designerTemplates') {
      return state.studies
        .filter((s) => s.designer)
        .map((s) => ({ id: s.id, code: s.code, name: s.designer.name || s.name || s.code }));
    }
    if (op === 'studyTemplate') {
      const found = state.studies.find((s) => s.id === q.id && s.designer);
      if (!found) throw Object.assign(Error('Template unavailable.'), { status: 404 });
      return structuredClone(found.designer.rawDesign || state.draft.design);
    }
    if (op === 'providerCatalog') {
      return {
        providers: [
          { id: 'demo-local', label: 'Local rehearsal model (browser demo)', models: ['rehearsal-standard'] },
        ],
      };
    }
    if (op === 'providerConnect') {
      return {
        connection: 'demo-conn-' + uuid().slice(0, 8),
        info: {
          provider: q.provider || 'Browser rehearsal',
          model: q.model || 'rehearsal-standard',
          destination: 'Local sandbox (no network call)',
          mode: 'test',
        },
      };
    }
    if (op === 'providerForget') return { removed: true };

    if (op === 'previewDesign') {
      const d = q.design || {};
      const versions = {};
      for (const id of d.selected || []) {
        const meta = lib.roster.find((c) => c.id === id);
        if (meta) versions[id] = { caseKey: fakeSha256('case:' + id), caseVersion: meta.version };
      }
      if (d.prep?.practice) {
        versions['TRAIN-01'] = { caseKey: fakeSha256('case:TRAIN-01'), caseVersion: fakeSha256(lib.cases['TRAIN-01']) };
      }
      const conditions = (d.arms || []).map((a) => ({
        code: a.id,
        title: a.name || a.id,
        aid: a.draft ? 'C' : a.chat === 'chart' ? 'B' : a.chat === 'messages' ? 'A' : 'none',
        chat: a.chat || 'off',
        summary: !!a.summary,
        draft: !!a.draft,
        conditionKey: fakeSha256(a),
      }));
      const members = [];
      for (const row of d.schedule || []) {
        const slots = [];
        let pos = 1;
        if (d.prep?.practice) {
          slots.push({ run: uuid(), caseId: 'TRAIN-01', condition: conditions[0]?.code || 'A', position: pos++, practice: true });
        }
        for (const v of row.visits || []) {
          slots.push({ run: uuid(), caseId: v.case, condition: v.arm, position: pos++, practice: false });
        }
        members.push({ person: row.id, role: 'physician', workspace: uuid(), slots });
        if (d.mode === 'versus' || (d.mode === 'custom' && d.matched)) {
          members.push({
            person: 'AG-' + row.id,
            role: 'agent',
            workspace: uuid(),
            slots: (row.visits || []).map((v, idx) => ({
              run: uuid(),
              caseId: v.case,
              condition: conditions[0]?.code || 'A',
              position: idx + 1,
              practice: false,
            })),
          });
        }
      }
      const planObj = {
        code: d.code || 'STUDY-' + Math.floor(100 + Math.random() * 900),
        name: d.name || 'Custom study',
        mode: d.mode === 'solo' ? 'clinical' : d.mode === 'versus' ? 'comparison' : d.mode || 'custom',
        brief: d.task || DEFAULT_DIABETES_TASK,
        taskKey: fakeSha256(d.task || DEFAULT_DIABETES_TASK),
        design: { method: d.method || 'Manual', cases: (d.selected || []).length },
        criteria: { requireEncounter: true, note: 'signed', signedOrders: true, response: 'none', skip: true },
        questions: {
          confidence: d.questions?.confidence ? 'plan' : 'off',
          workload: d.questions?.workload ? 'case' : 'off',
          experience: !!d.questions?.reliance,
          endQuestion: d.questions?.feedback ? 'Any additional comments?' : '',
        },
        tools: { agentAccess: d.agentInterface || 'screen', clipboardText: !!d.tracks?.clipboard, interpretDirections: false, fingerprint: 'demo-fp' },
        telemetry: { ...(d.tracks || {}), focus: true },
        graders: d.graderCodes || [],
        masking: 'blind',
        evidence: 'assigned',
        versions,
        conditions,
        members,
        designer: {
          name: d.name || 'Custom study',
          primary: d.primary || 'Clinical quality and safety',
          source: d.source || 'fictional',
          matched: d.mode === 'versus' || (d.mode === 'custom' && !!d.matched),
          retention: d.retention || 'Local browser sandbox',
          viewers: d.viewers || 'Investigator team',
          prep: d.prep || {},
          models: {
            assist: { which: 'assist', mode: 'test', provider: 'Prepared examples', model: d.models?.assist?.fixture || 'Standard examples' },
            ...(d.mode === 'versus' || (d.mode === 'custom' && d.matched)
              ? { agent: { which: 'agent', mode: 'test', provider: 'Prepared examples', model: d.models?.agent?.fixture || 'Standard examples' } }
              : {}),
          },
          rawDesign: d,
        },
      };
      const key = uuid();
      previews.set(key, { plan: planObj });
      return {
        preview: key,
        design: planObj.design,
        members: planObj.members,
        taskKey: planObj.taskKey,
        versions: planObj.versions,
        criteria: planObj.criteria,
        designer: planObj.designer,
        conditions: planObj.conditions,
      };
    }

    if (op === 'rehearse') {
      const d = q.design || {};
      const firstCase = q.practice ? 'TRAIN-01' : d.schedule?.[0]?.visits?.[0]?.case || d.selected?.[0] || 'Demo-01';
      const firstArm = d.arms?.[0] || { id: 'A', name: 'Condition A', chat: 'chart', summary: false, draft: false };
      const rKey = 'reh-' + uuid().slice(0, 8);
      const runId = uuid();
      const condObj = {
        code: firstArm.id,
        title: firstArm.name,
        aid: firstArm.draft ? 'C' : firstArm.chat === 'chart' ? 'B' : firstArm.chat === 'messages' ? 'A' : 'none',
        chat: firstArm.chat || 'off',
        summary: !!firstArm.summary,
        draft: !!firstArm.draft,
        conditionKey: fakeSha256(firstArm),
      };
      state.rehearsals = state.rehearsals || {};
      state.rehearsals[rKey] = {
        study: {
          id: 'rehearsal-' + rKey,
          code: 'REHEARSAL',
          mode: 'rehearsal',
          sandbox: true,
          brief: q.practice
            ? 'Read the latest message and write a brief practice note. Sign the note, resolve any pending orders, sign the encounter and submit from the schedule.'
            : d.task || DEFAULT_DIABETES_TASK,
          taskKey: fakeSha256(d.task || 'rehearsal'),
          criteria: { requireEncounter: true, note: 'signed', signedOrders: true, response: 'none', skip: true },
          questions: { confidence: 'off', workload: 'off', experience: false, endQuestion: '' },
          telemetry: { clock: true, navigation: true, edits: true, orders: true },
          conditions: [condObj],
          versions: { [firstCase]: { caseKey: fakeSha256(firstCase), caseVersion: fakeSha256(firstCase) } },
          members: [{ person: q.person || 'P-01', role: 'physician', workspace: 'ws-' + rKey, slots: [{ run: runId, caseId: firstCase, condition: condObj.code, position: 1, practice: !!q.practice }] }],
        },
      };
      saveState();
      const base = new URL('.', location.href);
      return { key: rKey, url: new URL('clinic.html?rehearsal=' + rKey, base).href };
    }
    if (op === 'rehearsalStep') {
      if (q.role === 'discard' && state.rehearsals) {
        delete state.rehearsals[q.key];
        saveState();
        return { discarded: true };
      }
      const base = new URL('.', location.href);
      const targetPage = q.role === 'grader' ? 'judge.html' : 'research.html';
      return { key: q.key, url: new URL(targetPage, base).href };
    }

    // 6. Investigator Dashboard RPCs (research.html)
    if (op === 'overview') {
      return {
        studies: state.studies.map((p) => buildDashboard(state, lib, p, false)),
        cases: lib.roster.map((c) => ({ id: c.id, label: c.label, specialty: c.specialty })),
        libraryKey: fakeSha256(lib.roster.map((c) => c.id)),
        build: BUILD_ID,
        local: false,
        role: 'pi',
      };
    }

    if (op === 'studyDetail') {
      const p = state.studies.find((x) => x.id === q.id);
      if (!p) throw Object.assign(Error('Study not found.'), { status: 404 });
      return buildDashboard(state, lib, p, true);
    }

    if (op === 'results') {
      const p = state.studies.find((x) => x.id === q.id);
      if (!p) throw Object.assign(Error('Study not found.'), { status: 404 });
      return {
        rows: buildResultsRows(state, p),
        protocol: { ...p, members: undefined },
      };
    }

    if (op === 'match') {
      const p = state.studies.find((x) => x.id === q.id);
      if (!p) throw Object.assign(Error('Study not found.'), { status: 404 });
      const localRows = buildResultsRows(state, p);
      const external = Array.isArray(q.rows) ? q.rows : [];
      const phys = localRows.filter((r) => r.role === 'physician');
      const matches = [];
      const unmatched = [];
      const item = (r) => ({
        run: r.run,
        condition: r.condition,
        conditionKey: r.conditionKey,
        role: r.role,
        build: r.build,
        access: r.access || null,
        agentAccess: r.tools?.agentAccess || null,
        sandbox: !!r.sandbox,
        training: !!r.training,
        primary: !!r.primary,
        participant: r.person,
        output: r.output,
        measures: r.measures,
        clinicalReceipt: r.clinicalReceipt,
        caseKey: r.caseKey,
        caseVersion: r.caseVersion,
        taskKey: r.taskKey,
      });
      for (const row of external) {
        const hit = phys.find((x) => x.caseKey === row.caseKey && x.caseVersion === row.caseVersion);
        if (hit) matches.push({ physician: item(hit), agent: item(row), flags: [] });
        else unmatched.push({ run: row.run || 'unknown', reason: 'No matching physician case version' });
      }
      return { schema: 'limerick-matched/1', matches, unmatched, missing: Math.max(0, phys.length - matches.length) };
    }

    if (op === 'preview') {
      const proto = q.protocol || {};
      const key = uuid();
      const firstCase = proto.cases?.[0] || 'Demo-01';
      const meta = lib.roster.find((c) => c.id === firstCase) || lib.roster[0];
      const conds = (proto.conditions || [{ code: 'Usual', title: 'Usual', aid: 'none', summary: false }]).map((c) => ({
        ...c,
        conditionKey: fakeSha256(c),
      }));
      const members = (proto.schedule?.people || [{ person: 'P-NEW', role: 'physician', cases: [meta.id], condition: conds[0].code }]).map((row) => ({
        person: row.person || 'P-NEW',
        role: row.role || 'physician',
        workspace: uuid(),
        slots: (row.cases || [meta.id]).map((cid, idx) => ({
          run: uuid(),
          caseId: cid,
          condition: row.condition || conds[0].code,
          position: idx + 1,
          practice: false,
        })),
      }));
      const planObj = {
        code: proto.code || 'STUDY-' + Math.floor(100 + Math.random() * 900),
        mode: proto.mode || 'clinical',
        brief: proto.brief || DEFAULT_DIABETES_TASK,
        taskKey: fakeSha256(proto.brief || DEFAULT_DIABETES_TASK),
        design: { method: proto.schedule?.method || 'manual', cases: (proto.cases || [meta.id]).length },
        criteria: proto.criteria || { requireEncounter: true, note: 'signed', signedOrders: true, response: 'none', skip: true },
        questions: proto.questions || { confidence: 'plan', workload: 'off', experience: false, endQuestion: '' },
        tools: proto.tools || { agentAccess: 'screen', clipboardText: false, interpretDirections: false, fingerprint: 'demo-fp' },
        telemetry: proto.telemetry || { outcome: true, receipt: true, clock: true, navigation: true, edits: true, orders: true },
        graders: proto.graders || [],
        masking: proto.masking || 'blind',
        evidence: proto.evidence || 'assigned',
        versions: Object.fromEntries(
          (proto.cases || [meta.id]).map((cid) => {
            const m = lib.roster.find((x) => x.id === cid) || meta;
            return [cid, { caseKey: fakeSha256('case:' + cid), caseVersion: m.version }];
          }),
        ),
        conditions: conds,
        members,
      };
      previews.set(key, { plan: planObj });
      return { preview: key, design: planObj.design, members: planObj.members, taskKey: planObj.taskKey };
    }

    if (op === 'publish') {
      const entry = previews.get(q.preview);
      if (!entry) throw Object.assign(Error('Verify the schedule again before creating this study.'), { status: 409 });
      const created = {
        ...entry.plan,
        id: uuid(),
        build: BUILD_ID,
        sandbox: false,
        training: false,
        created: nowIso(),
        enrollments: [],
      };
      state.studies.unshift(created);
      previews.delete(q.preview);
      saveState();
      return buildDashboard(state, lib, created, true);
    }

    if (op === 'invite' || op === 'revoke') {
      const p = state.studies.find((x) => x.id === q.id);
      if (!p) throw Object.assign(Error('Study not found.'), { status: 404 });
      state.invitations = (state.invitations || []).filter(
        (i) => !(i.study === p.id && i.role === q.role && i.person === q.person),
      );
      if (op === 'revoke') {
        state.invitations.push({ study: p.id, role: q.role, person: q.person, created: nowIso(), revoked: true });
        saveState();
        return { revoked: true };
      }
      state.invitations.push({ study: p.id, role: q.role, person: q.person, created: nowIso(), revoked: false });
      saveState();
      const base = new URL('.', location.href);
      const dest = q.role === 'grader' ? 'judge.html' : q.role === 'physician' || q.role === 'agent' ? 'clinic.html' : 'research.html';
      return {
        role: q.role,
        person: q.person,
        code: 'DEMO-' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000),
        url: new URL(dest, base).href,
      };
    }

    if (op === 'freePlay') {
      return { url: new URL('sandbox.html?guest=1', new URL('.', location.href)).href };
    }

    throw Object.assign(Error('Action unavailable in static browser demo: ' + op), { status: 400 });
  }

  // Intercept POST /bridge transparently while letting all static asset fetches pass through
  window.fetch = async function (input, init) {
    const urlStr = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
    const parsed = new URL(urlStr, location.href);
    if (parsed.pathname === '/bridge' && (!init || !init.method || init.method.toUpperCase() === 'POST')) {
      try {
        const bodyText = init && typeof init.body === 'string' ? init.body : '{}';
        const q = JSON.parse(bodyText);
        const result = await handleRpc(q);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      } catch (err) {
        const status = Number.isInteger(err?.status) ? err.status : 500;
        return new Response(JSON.stringify({ error: err?.message || 'Demo backend error.' }), {
          status,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
    }
    return realFetch(input, init);
  };
})();
