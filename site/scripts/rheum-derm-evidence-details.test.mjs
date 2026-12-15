import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  applyEvidenceDetailCorrections,
  buildDisplayTitle,
  enhanceDashboardHtml,
} from './rheum-derm-evidence-details.mjs';

const baseStudy = {
  id: 'generic-phase-2',
  domain: 'Dermatomyositis',
  condition: 'Adult dermatomyositis',
  intervention: 'Examplemab',
  administration: 'Intravenous infusions.',
  trial: 'Phase 2 randomized trial',
  design: 'Phase 2 randomized placebo-controlled trial',
  nct: 'NCT00000001',
  evidenceState: 'Emerging / Active',
  searchText: 'phase 2 randomized trial examplemab dermatomyositis',
};

test('generic study labels become identifiable from the listing', () => {
  assert.equal(
    buildDisplayTitle(baseStudy),
    'Examplemab for adult dermatomyositis — phase 2 randomized trial',
  );
});

test('linked registry arm dosing is promoted into the study regimen with provenance', () => {
  const app = {
    evidenceColors: {},
    stateCounts: { 'Emerging / Active': 1 },
    studies: [{ ...baseStudy }],
  };
  const registry = {
    records: {
      NCT00000001: {
        briefTitle: 'Examplemab in Dermatomyositis',
        lastUpdatePostDate: '2026-08-01',
        arms: [
          {
            label: 'Examplemab',
            type: 'EXPERIMENTAL',
            description: 'Examplemab 600 mg intravenously every 4 weeks for 3 doses.',
          },
        ],
      },
    },
  };

  const enhanced = applyEvidenceDetailCorrections(app, registry);
  const study = enhanced.studies[0];
  assert.equal(study.regimenDetailStatus, 'registry-dose');
  assert.equal(
    study.regimenSummary,
    'Examplemab 600 mg intravenously every 4 weeks for 3 doses.',
  );
  assert.deepEqual(study.regimenSources, [
    {
      identifier: 'NCT00000001',
      title: 'Examplemab in Dermatomyositis',
      checked: '2026-08-01',
      url: 'https://clinicaltrials.gov/study/NCT00000001',
    },
  ]);
});

test('the source-mismatched brepocitinib row is quarantined instead of relabeled as efficacy evidence', () => {
  const app = {
    evidenceColors: { 'Observational / Supportive': '#64748b' },
    stateCounts: { 'Observational / Supportive': 1 },
    studies: [{
      ...baseStudy,
      id: 's085-phase-2-randomized-trial',
      intervention: 'Brepocitinib',
      nct: 'NCT04027101',
    }],
  };

  const enhanced = applyEvidenceDetailCorrections(app, { records: {} });
  const study = enhanced.studies[0];
  assert.equal(study.evidenceState, 'Source mismatch / Quarantined');
  assert.equal(study.grade, 'U');
  assert.match(study.displayTitle, /quarantined/i);
  assert.match(study.metrics, /No verified phase 2 efficacy result/i);
  assert.match(study.sourceVerification, /NCT04027101.*polymyalgia rheumatica/i);
  assert.equal(enhanced.stateCounts['Observational / Supportive'], 0);
  assert.equal(enhanced.stateCounts['Source mismatch / Quarantined'], 1);
});

test('known registry identity defects and high-value dosing omissions are corrected', () => {
  const studies = [
    { ...baseStudy, id: 's082-resolve-1', trial: 'RESOLVE-1', intervention: 'Lenabasum', nct: 'NCT03398837' },
    { ...baseStudy, id: 's087-phase-2-proof-of-concept', trial: 'Phase 2 proof-of-concept', intervention: 'Dazukibart', nct: '' },
    { ...baseStudy, id: 's116-rapids-2', trial: 'RAPIDS-2', intervention: 'Bosentan', condition: 'SSc digital-ulcer disease', nct: 'NCT00301795' },
    { ...baseStudy, id: 's148-blister', trial: 'BLISTER', intervention: 'Doxycycline-initiated strategy', condition: 'Bullous pemphigoid', nct: 'NCT02226146' },
  ];
  const app = {
    evidenceColors: {},
    stateCounts: { 'Emerging / Active': studies.length },
    studies,
  };

  const enhanced = applyEvidenceDetailCorrections(app, { records: {} });
  const byId = new Map(enhanced.studies.map(study => [study.id, study]));

  assert.equal(byId.get('s082-resolve-1').trial, 'DETERMINE');
  assert.equal(byId.get('s082-resolve-1').nct, 'NCT03813160');
  assert.match(byId.get('s082-resolve-1').regimenSummary, /20 mg twice daily/i);

  assert.match(byId.get('s087-phase-2-proof-of-concept').regimenSummary, /150 or 600 mg.*every 4 weeks.*3 doses/i);
  assert.equal(byId.get('s087-phase-2-proof-of-concept').regimenDetailStatus, 'publication-dose');

  assert.equal(byId.get('s116-rapids-2').nct, '');
  assert.match(byId.get('s116-rapids-2').regimenSummary, /62\.5 mg twice daily.*125 mg twice daily/i);
  assert.match(byId.get('s116-rapids-2').notes, /unrelated lymphoma registry/i);

  assert.equal(byId.get('s148-blister').nct, 'ISRCTN13704604');
  assert.equal(byId.get('s148-blister').registryUrl, 'https://www.isrctn.com/ISRCTN13704604');
});

test('dashboard HTML exposes identifiable titles, regimen status, and source verification', () => {
  const app = {
    evidenceColors: { 'Emerging / Active': '#7c3aed' },
    stateCounts: { 'Emerging / Active': 1 },
    studies: [{ ...baseStudy }],
  };
  const fixture = `<!doctype html><style>.study-route { color: gray; }</style><script id="dashboard-data" type="application/json">${JSON.stringify(app)}</script><script>
const studies = APP.studies;
const order = ['Landmark / Pivotal','Comparative / Randomized','Emerging / Active','Observational / Supportive','Negative / Neutral','Critical / Retracted'];
function cardHtml(s) { return \`<button>\${highlight(s.trial)}</button><div class="study-route">\${highlight(s.administration)}</div>\`; }
function tableHtml(rows) { return \`<div>\${highlight(s.trial)} \${highlight(s.administration)}</div>\`; }
function renderCompareTray(){ return escapeHtml(s.trial); }
function openDetail(){ return \`<h2>\${escapeHtml(s.trial)}</h2><section class="detail-section"><h3>Administration</h3><p>\${escapeHtml(s.administration)}</p></section><div class="metadata-key">Verification notes</div><div>\${escapeHtml(s.notes||'—')}</div>\`; }
function studySummary(s){return \`\${s.trial}\nAdministration: \${s.administration}\`;}
function openCompare(){ const rows=[['Administration',s=>s.administration]]; return escapeHtml(s.trial); }
function exportCsv(){const fields=['trial','administration'];}
</script>`;

  const output = enhanceDashboardHtml(fixture, { records: {} });
  assert.match(output, /Study regimen/);
  assert.match(output, /regimenDetailStatus/);
  assert.match(output, /displayTitle/);
  assert.match(output, /Source verification/);
  assert.doesNotMatch(output, /\$\{highlight\(s\.trial\)\}/);
});

import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { runInNewContext, Script } from 'node:vm';
import { enrollmentFields, matchesEnrollment } from './rheum-derm-evidence-details.mjs';

test('participant filters respect units, bounds and missing or approximate enrollment', () => {
  const matches = (raw, op, n) => matchesEnrollment(enrollmentFields(raw), op, n);
  for (const label of ['Phase 3: NR in public summary', 'NR', 'Hundreds pooled',
    '~1200', 'Phase 3 planned ~400', '140+ RCTs', '14 studies', '1,990 treatment courses']) {
    assert.equal(enrollmentFields(label).nNumeric, null, label);
    assert.equal(matches(label, '<=', 3000), false, label);
  }
  for (const label of ['<100', '<100 pooled']) {
    assert.equal(matches(label, '>=', 100), false);
    assert.equal(matches(label, '=', 100), false);
    assert.equal(matches(label, '<', 100), true);
    assert.equal(matches(label, '<', 99), false);
  }
  assert.equal(matches('Phase 3: 365', '=', 365), true);
  assert.equal(matches('142 in SLS-II', '>=', 100), true);
  assert.equal(matches('1,200', '>=', 1000), true);
});

test('production payload keeps audit notices separate from query evidence, comparisons and CSV', () => {
  const read = path => readFileSync(new URL('../public/apps/rheum-derm-clinical-trials/' + path, import.meta.url), 'utf8');
  const parts = ['00','01','02','03','04','05','06','07','08a','08b','09','10'];
  const encoded = parts.map(id => read('dashboard.' + id + '.b64')).join('');
  const html = enhanceDashboardHtml(gunzipSync(Buffer.from(encoded, 'base64')).toString(), JSON.parse(read('registry-regimens.json')));
  const app = JSON.parse(html.split('type="application/json">')[1].split('</script>')[0]);
  const js = html.split('<script>')[1].split('</script>')[0];
  new Script(js);
  const script = js.slice(js.indexOf('const normalize ='), js.indexOf('const unique =')) +
    js.slice(js.indexOf('function tokenizeQuery'), js.indexOf('function filteredStudies')) +
    js.slice(js.indexOf('function toggleCompare'), js.indexOf('function renderCompareTray')) +
    js.slice(js.indexOf('function exportCsv'), js.indexOf('function initializeEvents'));
  let csv;
  const state = { currentResults: app.studies, compare: new Set() };
  const api = runInNewContext(script + '\n({parseQuery, queryMatch, toggleCompare, exportCsv})', {
    state, byId: new Map(app.studies.map(s => [s.id, s])), setTimeout() {},
    document: { createElement: () => ({ click() {} }) }, URL: { createObjectURL() {} },
    Blob: class { constructor([text]) { csv = text; } },
  });
  const search = query => app.studies.filter(s => api.queryMatch(s, api.parseQuery(query)).match);
  for (const [, query] of html.matchAll(/data-query="([^"]+)"/g)) {
    assert.ok(search(query).length, query);
  }
  assert.ok(html.includes('data-query="target:JAK"'));
  for (const q of ['n<=3', 'n=3', 'drug:brepocitinib n=47', '"oral brepocitinib improved both"']) {
    assert.equal(search(q).length, 0, q);
  }
  assert.ok(search('n>=100').every(s => s.nNumeric >= 100 && s.nUnit === 'participants'));
  const notice = search('brepocitinib').find(s => s.auditOnly);
  assert.equal(notice.nNumeric, null);
  assert.equal(notice.design, 'Unverified');
  assert.ok(app.reconciliation.some(r => r.Disposition === 'Quarantined' && r.Identifier === 'NCT04027101'));
  api.toggleCompare(notice.id);
  assert.equal(state.compare.size, 0);
  api.exportCsv();
  assert.doesNotMatch(csv, /quarantined source-mismatched record/i);
  assert.match(csv, /VALOR/);
  assert.match(csv, /nNumeric,nUnit,nQualifier,nReportedValue/);
  assert.equal(app.meta.analyticalRecords, 213);
});
