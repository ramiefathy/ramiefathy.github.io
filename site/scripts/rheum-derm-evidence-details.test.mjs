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

  assert.equal(byId.get('s116-rapids-2').nct, 'NCT00077584');
  assert.equal(byId.get('s116-rapids-2').registryUrl, 'https://clinicaltrials.gov/study/NCT00077584');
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
  assert.match(csv, /grade,evidenceState,status/);
  assert.equal(app.meta.analyticalRecords, 213);

  // Atlas frontend design contract compliance (no stale #0f766e, banned #7c3aed, Inter/Roboto, or backdrop-filter)
  assert.doesNotMatch(html, /#0f766e\b/i);
  assert.doesNotMatch(html, /#7c3aed\b/i);
  assert.doesNotMatch(html, /\b(?:Inter|Roboto)\b/);
  assert.doesNotMatch(html, /backdrop-filter/i);

  // Independent clinical audit P0 clinical & identity fixes verified in production payload
  const byStudyId = new Map(app.studies.map(s => [s.id, s]));
  assert.equal(byStudyId.get('s020-poetyk-pso-1-2').sourceUrl, 'https://doi.org/10.1016/j.jaad.2022.07.002');
  assert.equal(byStudyId.get('s113-assist').nct, 'NCT00278525');
  assert.equal(byStudyId.get('s114-astis').nct, 'ISRCTN54371254');
  assert.equal(byStudyId.get('s082-resolve-1').sourceUrl, 'https://clinicaltrials.gov/study/NCT03813160');
  assert.equal(byStudyId.get('s067-vent-03-phase-2a').routeGroup, 'Oral / dietary');
  assert.equal(byStudyId.get('s119-daisy').routeGroup, 'Subcutaneous');
  assert.equal(byStudyId.get('s120-vay736s12201').routeGroup, 'Subcutaneous');
  assert.equal(byStudyId.get('s152-mepolizumab-bp-trial').routeGroup, 'Intravenous / infusion');
  assert.match(byStudyId.get('s053-r333-phase-2').target, /JAK\/SYK/i);
  assert.match(byStudyId.get('s059-explorer').metrics, /29\.6% with rituximab versus 28\.4% with placebo/);
  assert.match(byStudyId.get('s187-thalidomide-rct').metrics, /2\/32 \(6%\).*5\/31 \(16%\)/);
  assert.equal(byStudyId.get('s125-uva1-dose-comparison-trial').nNumeric, 78);
  assert.equal(byStudyId.get('s025-iconic-phase-3-program').regimenDetailStatus, 'publication-dose');
  assert.match(byStudyId.get('s025-iconic-phase-3-program').regimenSummary, /200 mg once daily/i);
  assert.equal(byStudyId.get('s025-iconic-phase-3-program').nQualifier, 'approximate');

  // --- Tier 1 regression & schema checks ---
  // 1. Glossary schema matches { Abbreviation, 'Expanded term', Context } with 0 blank cards
  assert.equal(app.glossary.length, 73);
  for (const term of ['MDA5', 'IIM', 'IVIG', 'SSc-ILD', 'IBD']) {
    const entry = app.glossary.find(g => g['Abbreviation'] === term);
    assert.ok(entry, `missing glossary entry ${term}`);
    assert.ok(entry['Expanded term'] && entry['Expanded term'].length > 3, `blank Expanded term for ${term}`);
    assert.ok(entry['Context'] && entry['Context'].length > 5, `blank Context for ${term}`);
    assert.equal('term' in entry, false);
  }
  assert.equal(app.glossary.filter(g => !g['Abbreviation'] || !g['Expanded term'] || !g['Context']).length, 0);

  // 2. meta.negative includes Critical / Retracted (27) and all domainSummaries match rows with 0 drift
  assert.equal(app.meta.negative, 27);
  assert.equal(app.meta.emerging, 30);
  assert.equal(app.meta.directSkin, 160);
  assert.equal(app.stateCounts['Landmark / Pivotal'], 85);
  assert.equal(app.stateCounts['Emerging / Active'], 30);
  assert.equal('downloads' in app.meta, false);
  for (const summary of app.domainSummaries) {
    const eligibleRows = app.studies.filter(s => s.domain === summary.domain && !s.auditOnly);
    assert.equal(summary.directSkin, eligibleRows.filter(s => s.skinDirect).length, `${summary.domain} directSkin`);
    assert.equal(summary.emerging, eligibleRows.filter(s => s.evidenceState === 'Emerging / Active').length, `${summary.domain} emerging`);
    assert.equal(
      summary.negative,
      eligibleRows.filter(s => s.evidenceState === 'Negative / Neutral' || s.evidenceState === 'Critical / Retracted').length,
      `${summary.domain} negative`,
    );
  }

  // 3. Bogus NCTs eliminated from sourceVerification (s067 -> NCT07260877, s120 -> NCT06470048)
  assert.doesNotMatch(html, /NCT07142239|NCT06704009/);
  assert.match(byStudyId.get('s067-vent-03-phase-2a').sourceVerification, /NCT07260877/);
  assert.match(byStudyId.get('s120-vay736s12201').sourceVerification, /NCT06470048/);
  assert.equal(byStudyId.get('s120-vay736s12201').nNumeric, 203);

  // 4. s059 EXPLORER: no fabricated P=0.973; verified NCT00137969 statistics present
  assert.doesNotMatch(byStudyId.get('s059-explorer').metrics, /0\.973/);
  assert.match(byStudyId.get('s059-explorer').metrics, /CMH P=0\.9069/);
  assert.match(byStudyId.get('s059-explorer').metrics, /P=0\.4875/);

  // 5. DOSE_PATTERN, VARIABLE_REGIMEN_PATTERN ordering, and modal regimenDetails hygiene
  assert.equal(byStudyId.get('s096-rituximab-iim-systematic-review-and-meta-analysis').regimenDetailStatus, 'variable-regimen');
  assert.ok(byStudyId.get('s021-psoaring-1-2').regimenDetails.some(d => /Tapinarof cream, 1%/i.test(d)));
  const original = JSON.parse(read('registry-regimens.json')).records.NCT00784589;
  assert.deepEqual(byStudyId.get('s139-ritux-3').regimenDetails,
    original.interventions.map(item => item.description));
  assert.ok(byStudyId.get('s022-dermis-1-2').regimenDetails.some(d => /roflumilast cream 0\.3%/i.test(d)));
  assert.ok(byStudyId.get('s212-true-v1-true-v2').regimenDetails.some(d => /ruxolitinib 1\.5% cream/i.test(d)));
  assert.ok(byStudyId.get('s077-proderm').regimenDetails.some(d => /Octagam 10%/i.test(d)));
  // Regimen extraction regressions: preserve active-drug doses alongside placebo (OPAL Broaden 40 mg)
  // and preserve post-240-char dose-step / dose-reduction sentences (s077/s078 1.0 g/kg, s189 20 mg BID).
  assert.ok(byStudyId.get('s039-opal-broaden-beyond').regimenDetails.some(d => /Adalimumab 40 mg/i.test(d)));
  assert.ok(byStudyId.get('s077-proderm').regimenDetails.some(d => /1\.0 g\/kg Octagam 10%/i.test(d)));
  assert.ok(byStudyId.get('s078-proderm-cutaneous-post-hoc').regimenDetails.some(d => /1\.0 g\/kg Octagam 10%/i.test(d)));
  assert.ok(byStudyId.get('s189-phase-2-apremilast-trial').regimenDetails.some(d => /20 mg BID/i.test(d)));
  for (const curatedId of ['s013-voyage-1-2', 's062-lilac-part-b', 's115-scot', 's118-belimumab-pilot', 's178-advocate', 's179-ritazarem', 's214-liberty-csu-cupid-a-b-c']) {
    assert.deepEqual(byStudyId.get(curatedId).regimenDetails, [], `${curatedId} should not dump raw regimenDetails`);
  }
  for (const s of app.studies) {
    for (const det of s.regimenDetails || []) {
      assert.ok(det.trim().length > 0, 'empty regimen detail');
      assert.doesNotMatch(det, /\\[\^&\-<>[\]]|at no cost to the patient/i, `${s.id} regimenDetails contains raw escape or boilerplate`);
    }
  }

  // 6. s086 VALOR, s043 POETYK PsA, designGroup fixes, s018/s063/s103/s118/s210, methods grades
  assert.doesNotMatch(byStudyId.get('s086-valor').impact, /if approved/i);
  assert.match(byStudyId.get('s086-valor').caveats, /boxed warning/i);
  assert.match(byStudyId.get('s086-valor').metrics, /23%/);
  assert.equal(byStudyId.get('s043-poetyk-psa-1-2').evidenceState, 'Landmark / Pivotal');
  assert.equal(byStudyId.get('s043-poetyk-psa-1-2').nNumeric, 1399);
  assert.match(byStudyId.get('s043-poetyk-psa-1-2').status, /FDA approved.*March 6, 2026.*European Commission approved.*May 8, 2026/i);
  assert.equal(byStudyId.get('s088-phase-3-program-open-label-extension').designGroup, 'Prospective / open-label');
  assert.equal(byStudyId.get('s091-prospective-tofacitinib-early-intervention-study').designGroup, 'Prospective / open-label');
  assert.equal(byStudyId.get('s092-japanese-multicenter-prospective-triple-therapy-study').designGroup, 'Prospective / open-label');
  assert.equal(byStudyId.get('s155-historical-comparative-mmp-studies').designGroup, 'Other / mixed design');
  assert.match(byStudyId.get('s155-historical-comparative-mmp-studies').design, /Foster 1986.*N=24.*N=40/i);
  assert.match(byStudyId.get('s018-be-vivid-be-sure-be-radiant').regimenSummary, /every 4 weeks \(BE VIVID\).*80 mg at week 0/i);
  assert.match(byStudyId.get('s063-amethyst-part-a').regimenSummary, /phase 2\/3/i);
  assert.equal(byStudyId.get('s103-scleroderma-lung-study-ii').regimenDetailStatus, 'registry-dose');
  assert.match(byStudyId.get('s118-belimumab-pilot').regimenSummary, /weeks 0, 2, and 4.*every 4 weeks through week 48/i);
  assert.equal(byStudyId.get('s118-belimumab-pilot').regimenDetailStatus, 'publication-dose');
  assert.match(byStudyId.get('s210-allegro-2b-3').regimenSummary, /50 mg or 30 mg once daily.*200 mg once-daily 4-week loading/i);
  const gradeMethod = app.methods.find(m => m.section === 'Evidence grade definitions');
  assert.ok(gradeMethod);
  for (const token of ['B1 synthesis', 'B2 synthesis', 'C1 synthesis', 'N/B', 'subgrade']) {
    assert.ok(gradeMethod.details.includes(token), `grade definitions missing ${token}`);
  }

  // --- Tier 2 clinical, citation, recalled NCT, and late-2026 regulatory checks ---
  assert.match(byStudyId.get('s027-stride-onward-1-2').regimenSummary, /40 mg twice daily/i);
  assert.equal(byStudyId.get('s027-stride-onward-1-2').nct, 'NCT06586112; NCT06588738');
  assert.match(byStudyId.get('s027-stride-onward-1-2').citation, /Blauvelt A.*2026;94\(1\):57-65/);
  assert.doesNotMatch(byStudyId.get('s027-stride-onward-1-2').citation, /Warren RB/);
  assert.match(byStudyId.get('s027-stride-onward-1-2').status, /December 9, 2026/);

  assert.match(byStudyId.get('s028-ticopa').metrics, /OR 1\.91.*P=0\.0392/);
  assert.match(byStudyId.get('s028-ticopa').metrics, /61\.8% \[55\/89\] vs 44\.0% \[37\/84\]/);
  assert.doesNotMatch(byStudyId.get('s028-ticopa').metrics, /42%.*22%/);
  assert.match(byStudyId.get('s028-ticopa').metrics, /40\.7%.*72\.3%/);

  assert.equal(byStudyId.get('s116-rapids-2').nct, 'NCT00077584');
  assert.equal(byStudyId.get('s094-alkivia').nct, 'NCT05523167');
  assert.equal(byStudyId.get('s094-alkivia').nNumeric, 265);
  assert.match(byStudyId.get('s094-alkivia').metrics, /47\.95.*32\.56.*P=0\.0011/);
  assert.match(byStudyId.get('s026-pivotal-phase-3-program-and-deucravacitinib-head-to-head').nct, /NCT06088043.*NCT06108544/);
  assert.match(byStudyId.get('s026-pivotal-phase-3-program-and-deucravacitinib-head-to-head').status, /Priority Review.*September 14, 2026.*Q1 2027/i);

  assert.match(byStudyId.get('s156-ivig-prospective-comparative-studies').citation, /Letko E.*2004.*Foster CS.*1999/);
  assert.doesNotMatch(byStudyId.get('s156-ivig-prospective-comparative-studies').citation, /oral pemphigoid/i);
  assert.equal(byStudyId.get('s084-apremilast-open-label-trial').doi, '10.1001/jamadermatol.2022.3917');
  assert.match(byStudyId.get('s084-apremilast-open-label-trial').citation, /Bitar C.*JAMA Dermatol.*2022/);

  assert.match(byStudyId.get('s178-advocate').status, /EU\/EEA authorization revoked.*August 6, 2026.*FDA-2026-N-1321/i);
  assert.match(byStudyId.get('s061-tulip-2').regimenSummary, /120 mg once weekly.*April 27, 2026/i);
  assert.match(byStudyId.get('s063-amethyst-part-a').metrics, /CLASI-70.*P=0\.0001/);
  assert.match(byStudyId.get('s065-paisley-phase-2').status, /POETYK SLE-1 met.*POETYK SLE-2 missed/i);
  assert.match(byStudyId.get('s182-ocean').status, /November 25, 2026.*H1 2027/i);

  // All 17 remaining landmark/phase-2 regimens reconciled to publication-dose
  for (const id of [
    's044-ellis-cyclosporine-dose-ranging-trial', 's100-cat-192-phase-1-2', 's138-japanese-ivig-randomized-trial',
    's001-heydendael-head-to-head-trial', 's050-japanese-phase-3-hydroxychloroquine-trial',
    's090-printo-juvenile-dm-trial', 's124-kreuter-randomized-phototherapy-trial',
    's126-juvenile-localized-scleroderma-rct', 's168-cycazarem', 's169-cyclops', 's170-noram',
    's172-rituxvas', 's174-mainritsan2', 's175-improve', 's177-lovas',
    's183-de-vita-randomized-trial', 's186-double-blind-colchicine-trial',
  ]) {
    assert.equal(byStudyId.get(id).regimenDetailStatus, 'publication-dose', `${id} should be publication-dose`);
  }
  assert.doesNotMatch(byStudyId.get('s168-cycazarem').administration, /intravenous/i);

  // P1-31: zero fabricated "[title] investigators." citations + dynamic PubMed search label
  assert.equal(app.studies.filter(s => /investigators\./i.test(s.citation || '')).length, 0);
  assert.ok(html.includes("?'PubMed search':'Primary source'"));

  // --- Tier 3 & Refuted safeguards ---
  // s070 MUST remain at week 52 (refuted audit call; Morand 2022 PMID 38288923 verbatim week 52)
  assert.match(byStudyId.get('s070-pooled-tulip-1-tulip-2-organ-domain-analysis').metrics, /week 52/);
  assert.doesNotMatch(byStudyId.get('s070-pooled-tulip-1-tulip-2-organ-domain-analysis').metrics, /week 12/);
  // s119 DAISY remains active/ongoing without premature readout
  assert.match(byStudyId.get('s119-daisy').status, /ongoing|active, not recruiting/i);
  assert.match(byStudyId.get('s208-be-heard-i-be-heard-ii').metrics, /47\.8%/);
  assert.match(byStudyId.get('s208-be-heard-i-be-heard-ii').finding, /48% versus 29%/);
  assert.match(byStudyId.get('s046-cimpact-cimpasi-1-cimpasi-2').endpoint, /week 12 \(CIMPACT\)/);
  assert.match(byStudyId.get('s077-proderm').impact, /first FDA-approved IVIG/);
  assert.match(byStudyId.get('s090-printo-juvenile-dm-trial').metrics, /70% \(32\/46\).*pooled combination arms/i);
  assert.match(byStudyId.get('s093-nejm-autoimmune-car-t-case-series').notes, /s122/);
  assert.match(byStudyId.get('s122-nejm-autoimmune-car-t-case-series').notes, /s093/);
  assert.match(byStudyId.get('s145-reset-pv').status, /DSG3-CAART arm closed.*CABA-201/i);
  assert.equal(byStudyId.get('s154-ballad-ballad').registryUrl, 'https://clinicaltrials.gov/study/NCT05267600');
  assert.match(byStudyId.get('s192-prospective-and-large-multicenter-cohorts').citation, /Vallet H.*Tugal-Tutkun 2005.*N=13/i);
  for (const id of [
    's047-cochrane-psoriasis-network-meta-analysis-2025-update',
    's078-proderm-cutaneous-post-hoc',
    's096-rituximab-iim-systematic-review-and-meta-analysis',
    's166-dupilumab-bp-systematic-review-and-single-arm-meta-analysis',
    's211-thrive-aa1-thrive-aa2',
    's214-liberty-csu-cupid-a-b-c',
  ]) {
    assert.equal(byStudyId.get(id).citationType, 'Bibliographic article citation', `${id} citationType`);
  }
  assert.match(byStudyId.get('s214-liberty-csu-cupid-a-b-c').citation, /Casale TB.*2026;162\(4\):350-358/);
  assert.equal(app.alerts.some(a => /the report's/i.test(a)), false);
  assert.doesNotMatch(html, /the report's/i);
  const coverageMethod = app.methods.find(m => m.section === 'Coverage');
  assert.ok(coverageMethod);
  assert.match(coverageMethod.details, /165 eligible records with conventional author–title–journal bibliographic citations/);
  assert.match(coverageMethod.details, /48 eligible multi-study/);
});

test('DOSE_PATTERN rejects bare efficacy percentages and matches topical %, commas, and cGy/Gy', () => {
  const makeApp = (administration, design = 'Phase 3 RCT', trial = 'Test Trial') => ({
    evidenceColors: {},
    stateCounts: { 'Emerging / Active': 1 },
    studies: [{ ...baseStudy, id: 'dose-test', trial, design, administration, nct: '' }],
  });
  // Bare efficacy percentage must NOT be treated as a dose
  assert.equal(
    applyEvidenceDetailCorrections(makeApp('Oral investigational drug achieving 50% PASI reduction.'), { records: {} })
      .studies[0].regimenDetailStatus,
    'dose-not-reported',
  );
  // Topical % before and after formulation word, comma numbers, and cGy/Gy MUST match
  for (const admin of [
    'Topical 0.05% clobetasol cream applied twice daily.',
    'Tapinarof cream, 1%, applied once daily.',
    'Roflumilast cream 0.3% once daily.',
    'Ruxolitinib cream 1.5% twice daily.',
    'Octagam 10% infused intravenously.',
    'Rituximab IV 1,000 mg on days 1 and 15.',
    'Fractionated total-body irradiation 800 cGy.',
    'Targeted radiotherapy 20 Gy.',
  ]) {
    assert.equal(
      applyEvidenceDetailCorrections(makeApp(admin), { records: {} }).studies[0].regimenDetailStatus,
      'record-dose',
      admin,
    );
  }
  // Meta-analysis stays variable-regimen even when administration quotes common doses
  assert.equal(
    applyEvidenceDetailCorrections(
      makeApp('Evidence synthesis of IV rituximab 1,000 mg or 375 mg/m².', 'Systematic review and meta-analysis', 'Meta-analysis'),
      { records: {} },
    ).studies[0].regimenDetailStatus,
    'variable-regimen',
  );
});

test('registryDoseDetails preserves active doses alongside placebo and excludes placebo-only descriptions', () => {
  const app = {
    evidenceColors: {},
    stateCounts: { 'Emerging / Active': 1 },
    studies: [{ ...baseStudy, id: 'placebo-mix-test', administration: 'Subcutaneous injection.', nct: 'NCT00000099' }],
  };
  const registry = {
    records: {
      NCT00000099: {
        briefTitle: 'Double-dummy comparator trial',
        lastUpdatePostDate: '2026-08-01',
        interventions: [
          {
            type: 'DRUG',
            name: 'Adalimumab',
            description: 'Placebo po 2 tablets BIDx 12 months Adalimumab 40 mg subcu injections every 2 weeks x 12 months',
          },
          {
            type: 'DRUG',
            name: 'Dummy arm',
            description: 'Participants receive matching placebo 10 mg oral tablet once daily.',
          },
          {
            type: 'DRUG',
            name: 'Saline arm',
            description: 'Normal saline 100 mL IV infusion every 4 weeks.',
          },
        ],
      },
    },
  };
  const enhanced = applyEvidenceDetailCorrections(app, registry);
  const details = enhanced.studies[0].regimenDetails;
  assert.equal(details.length, 1);
  assert.match(details[0], /Adalimumab 40 mg/i);
});

test('complete detail preserves qualifiers and all items independently of compact summary', () => {
  const arms = Array.from({ length: 7 }, (_, i) => ({
    label: 'Examplemab', type: 'EXPERIMENTAL',
    description: `Examplemab ${i + 1} mg. ${'Additional context. '.repeat(14)}Retain qualifier.`,
  }));
  const app = { evidenceColors: {}, stateCounts: {}, studies: [{ ...baseStudy }] };
  const registry = { records: { NCT00000001: { arms } } };
  const [study] = applyEvidenceDetailCorrections(app, registry).studies;
  assert.deepEqual(study.regimenDetails, arms.map(item => item.description));
  assert.ok(study.regimenSummary.length <= 290);
});

test('decide eligibility before excerpting, even when the only dose is late in one sentence', () => {
  const prefix = 'Additional context '.repeat(20);
  const description = prefix + 'Examplemab 600 mg once per week.';
  for (const name of ['Examplemab', 'Examplemab 10 mg']) {
    const interventions = [
      { name, description },
      { name: 'Control', description: 'Placebo ' + prefix + '10 mg.' },
      { name: 'Other', description: prefix + '20 mg at no cost to the patient.' },
    ];
    const app = { evidenceColors: {}, stateCounts: {}, studies: [{ ...baseStudy }] };
    const registry = { records: { NCT00000001: { interventions } } };
    const [study] = applyEvidenceDetailCorrections(app, registry).studies;
    assert.deepEqual(study.regimenDetails, [description]);
    assert.equal(study.regimenDetailStatus, 'registry-dose');
    assert.match(study.regimenSummary, /full regimen detail/i);
    assert.doesNotMatch(study.regimenSummary, /\d/);
    assert.ok(study.regimenSummary.length <= 290);
  }
});

test('unsafe excerpts direct readers to full details without borrowing a placebo or clipping numbers', () => {
  const details = description => {
    const app = { evidenceColors: {}, stateCounts: {}, studies: [{ ...baseStudy }] };
    const registry = { records: { NCT00000001: { interventions: [{ name: 'Examplemab', description }] } } };
    const [study] = applyEvidenceDetailCorrections(app, registry).studies;
    assert.deepEqual(study.regimenDetails, [description]);
    assert.equal(study.regimenDetailStatus, 'registry-dose');
    return study.regimenSummary;
  };
  const prefix = 'Additional context '.repeat(20);
  const mixed = 'Placebo 10 mL weekly. ' + prefix + 'Examplemab 300 mg once per week.';
  assert.doesNotMatch(details(mixed), /10 mL/);
  assert.match(details(mixed), /full regimen detail/i);
  for (let i = 0; i <= 16; i++) {
    const description = prefix + '1200 participants ' + 'x'.repeat(38 + i) +
      ' 300 mg ' + 'y'.repeat(165 + i) + ' 150 mg monthly ' + prefix.trim();
    const summary = details(description);
    assert.match(summary, /full regimen detail/i);
    assert.doesNotMatch(summary, /\d/);
  }
  assert.equal(details('Examplemab 300 mg weekly.'), 'Examplemab 300 mg weekly.');
});

test('summary limits preserve all linked items as a unit or point to the intact details', () => {
  const pointer = 'See the full regimen details in the study record.';
  function check(descriptions, expected) {
    const interventions = descriptions.map(description => ({ name: 'Examplemab', description }));
    const registry = { records: { NCT00000001: { interventions } } };
    const app = { evidenceColors: {}, stateCounts: {}, studies: [{ ...baseStudy }] };
    const [study] = applyEvidenceDetailCorrections(app, registry).studies;
    assert.deepEqual(study.regimenDetails, descriptions);
    assert.equal(study.regimenDetailStatus, 'registry-dose');
    assert.equal(study.regimenSummary, expected);
    assert.ok(study.regimenSummary.length <= 290);
  }
  const item = (start, n) => start + 'x'.repeat(n - start.length - 1) + '.';
  const a = item('Examplemab 10 mg ', 150);
  const b = item('Trial item 20 mg ', 139);
  check([item('Examplemab 10 mg ', 240)], item('Examplemab 10 mg ', 240));
  check([a, b], a + ' ' + b);
  check([a, b + 'x'], pointer);
  check([item('Examplemab 10 mg ', 241)], pointer);
  check(['Placebo 10 mL weekly and then ' + 'additional context '.repeat(20) + 'Examplemab 300 mg.'], pointer);
  check(['An approx. 40 mg description. ' + 'additional context '.repeat(20) + 'Retain qualifiers.'], pointer);
  for (let offset = -8; offset <= 8; offset++) {
    const ending = ' 150 mg after verification.';
    check([item('Examplemab 300 mg ', 239 + offset) + ending], pointer);
    check([a, item('Trial item 20 mg ', 139 + offset) + ending], pointer);
  }
  check(Array.from({length: 7}, (_, i) => 'Item ' + i + ' at 100 mg.'),
    Array.from({length: 7}, (_, i) => 'Item ' + i + ' at 100 mg.').join(' '));
});
