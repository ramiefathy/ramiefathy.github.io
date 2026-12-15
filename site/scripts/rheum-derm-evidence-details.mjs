const DATA_PATTERN = /(<script id="dashboard-data" type="application\/json">)([\s\S]*?)(<\/script>)/;

const QUARANTINE_STATE = 'Source mismatch / Quarantined';
const QUARANTINE_COLOR = '#991b1b';

const STUDY_CORRECTIONS = {
  's064-phase-2-iberdomide-sle-trial': {
    trial: 'Iberdomide dose-ranging phase 2 SLE trial',
    administration: 'Oral iberdomide 0.15 mg, 0.30 mg, or 0.45 mg once daily versus placebo for 24 weeks.',
    regimenSummary: 'Oral iberdomide 0.15 mg, 0.30 mg, or 0.45 mg once daily versus placebo for 24 weeks.',
    regimenDetailStatus: 'registry-dose',
    sourceVerification: 'ClinicalTrials.gov NCT03161483 identifies the 0.15 mg, 0.30 mg, and 0.45 mg once-daily arms.',
  },
  's081-phase-2-skin-predominant-dm-trial': {
    trial: 'Lenabasum skin-predominant dermatomyositis phase 2 trial',
  },
  's082-resolve-1': {
    trial: 'DETERMINE',
    nct: 'NCT03813160',
    registryUrl: 'https://clinicaltrials.gov/study/NCT03813160',
    administration: 'Oral lenabasum 20 mg twice daily, 5 mg twice daily, or placebo twice daily; planned for 52 weeks and stopped after all participants completed week 28.',
    regimenSummary: 'Oral lenabasum 20 mg twice daily, 5 mg twice daily, or placebo twice daily; planned for 52 weeks and stopped after all participants completed week 28.',
    regimenDetailStatus: 'registry-dose',
    sourceVerification: 'Registry identity corrected to DETERMINE (NCT03813160). The previously listed NCT03398837 is RESOLVE-1 in diffuse cutaneous systemic sclerosis, not dermatomyositis.',
    notes: 'Registry identifier corrected from the unrelated SSc RESOLVE-1 record NCT03398837 to the dermatomyositis DETERMINE record NCT03813160.',
  },
  's085-phase-2-randomized-trial': {
    auditOnly: true,
    trial: 'Brepocitinib adult dermatomyositis phase 2 record — quarantined',
    displayTitle: 'Brepocitinib for adult dermatomyositis — quarantined source-mismatched record',
    administration: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenSummary: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenDetailStatus: 'source-mismatch',
    category: 'Unverified — source mismatch',
    grade: 'U',
    status: 'Quarantined pending a correct primary source; excluded from efficacy interpretation.',
    evidenceState: QUARANTINE_STATE,
    year: 'Unverified',
    yearNum: null,
    target: '',
    design: 'Unverified',
    designGroup: '',
    n: 'Unverified',
    comparator: 'Unverified',
    endpoint: 'Unverified',
    population: 'Unverified',
    routeGroup: '',
    skinDirect: null,
    skinRelevance: 'Unverified',
    metrics: 'No verified phase 2 efficacy result is reported. The cited NCT04027101 is BACHELOR, a baricitinib trial in polymyalgia rheumatica. The verified brepocitinib dermatomyositis evidence is the separately listed VALOR phase 3 trial (NCT05437263).',
    finding: 'Source mismatch; no phase 2 efficacy inference is retained.',
    impact: 'None assigned. This record is quarantined until a matching primary source is supplied.',
    caveats: 'The prior registry identifier, disease, intervention, sample, dosing, and efficacy narrative did not resolve to the same study.',
    nct: '',
    doi: '',
    sourceUrl: '',
    registryUrl: '',
    citation: 'Quarantined dashboard record. Rejected identifier: NCT04027101 (BACHELOR; baricitinib in polymyalgia rheumatica). No matching brepocitinib dermatomyositis phase 2 primary source verified as of 2026-08-12.',
    citationType: 'Quarantined source-mismatch record',
    sourceVerification: 'Rejected NCT04027101: the registry describes baricitinib for polymyalgia rheumatica, not brepocitinib for dermatomyositis.',
    notes: 'Quarantined on 2026-08-12 after direct ClinicalTrials.gov identity reconciliation.',
  },
  's087-phase-2-proof-of-concept': {
    trial: 'Dazukibart phase 2 dermatomyositis trial',
    nct: 'NCT03181893',
    registryUrl: 'https://clinicaltrials.gov/study/NCT03181893',
    administration: 'Intravenous dazukibart 150 mg or 600 mg every 4 weeks for 3 doses versus placebo.',
    regimenSummary: 'Intravenous dazukibart 150 or 600 mg every 4 weeks for 3 doses versus placebo.',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'Dose and schedule verified against the primary Lancet report, DOI 10.1016/S0140-6736(24)02071-3 (trial registration NCT03181893).',
  },
  's088-phase-3-program-open-label-extension': {
    trial: 'Dazukibart phase 3 IIM open-label extension',
    administration: 'Intravenous dazukibart every 4 weeks; the numeric dose is not disclosed in the public registry record.',
    regimenSummary: 'Intravenous dazukibart every 4 weeks; numeric dose not disclosed in the public registry record.',
    regimenDetailStatus: 'registry-schedule',
  },
  's111-phase-2-and-resolve-1': {
    trial: 'Lenabasum SSc program: phase 2 and RESOLVE-1',
    administration: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenSummary: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenDetailStatus: 'registry-dose',
  },
  's116-rapids-2': {
    administration: 'Oral bosentan 62.5 mg twice daily for 4 weeks, then 125 mg twice daily for 20 weeks, versus placebo.',
    regimenSummary: 'Oral bosentan 62.5 mg twice daily for 4 weeks, then 125 mg twice daily for 20 weeks, versus placebo.',
    regimenDetailStatus: 'publication-dose',
    nct: '',
    registryUrl: '',
    sourceVerification: 'Primary publication verified by DOI 10.1136/ard.2010.130658. The previously listed NCT00301795 is an unrelated follicular-lymphoma trial and was removed.',
    notes: 'Removed unrelated lymphoma registry NCT00301795; identity and regimen verified against the RAPIDS-2 primary publication.',
  },
  's148-blister': {
    nct: 'ISRCTN13704604',
    registryUrl: 'https://www.isrctn.com/ISRCTN13704604',
    sourceVerification: 'Registry identity corrected to ISRCTN13704604. The previously listed NCT02226146 is a bertilimumab bullous-pemphigoid study, not BLISTER.',
    notes: 'Registry identifier corrected from unrelated NCT02226146 to ISRCTN13704604.',
  },
  's187-thalidomide-rct': {
    trial: 'Thalidomide mucocutaneous Behçet randomized trial',
  },
  's189-phase-2-apremilast-trial': {
    trial: 'Apremilast Behçet oral-ulcer phase 2 trial',
  },
};

const GENERIC_TITLE = /^(?:phase\s*[123](?:a|b)?|randomi[sz]ed(?: controlled)? trial|open-label trial|prospective study)/i;
const DOSE_PATTERN = /(?:\b\d+(?:\.\d+)?\s*(?:mg|g|mcg|µg|ug|units?|iu|mL|ml|%)(?=\s|[),.;/]|$)|\b\d+(?:\.\d+)?\s*(?:mg|g|mcg|µg|ug)\s*\/\s*(?:kg|day|week|m2|m²)(?=\s|[),.;/]|$)|\b\d+(?:\.\d+)?\s*(?:J|mJ)\s*\/\s*cm(?:2|²)(?=\s|[),.;/]|$))/i;
const VARIABLE_REGIMEN_PATTERN = /(?:systematic review|meta-analysis|network meta-analysis|evidence synthesis|case series|cohort evidence|across .* trials|no single administration)/i;

export const EVIDENCE_DETAIL_RELEASE_EXPECTATIONS = Object.freeze({
  studies: 214,
  quarantined: 1,
  regimenDetailCounts: Object.freeze({
    'record-dose': 72,
    'registry-dose': 31,
    'publication-dose': 2,
    'variable-regimen': 18,
    'registry-schedule': 1,
    'dose-not-reported': 89,
    'source-mismatch': 1,
  }),
});

function lowerInitial(value) {
  if (!value) return '';
  return value[0].toLowerCase() + value.slice(1);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function registryIdentifiers(value) {
  return String(value || '').match(/NCT\d{8}/g) || [];
}

function registryDoseDetails(record) {
  if (!record) return [];
  const arms = Array.isArray(record.arms) ? record.arms : [];
  const interventions = Array.isArray(record.interventions) ? record.interventions : [];
  return unique([...arms, ...interventions]
    .flatMap(item => [item.description, item.name])
    .map(value => String(value || '').replace(/\s+/g, ' ').trim())
    .filter(description => DOSE_PATTERN.test(description)));
}

export function buildDisplayTitle(study) {
  if (study.displayTitle) return study.displayTitle;
  const trial = String(study.trial || '').trim();
  const intervention = String(study.intervention || 'Intervention').trim();
  const condition = String(study.condition || 'the listed condition').trim();
  if (GENERIC_TITLE.test(trial)) {
    return `${intervention} for ${lowerInitial(condition)} — ${lowerInitial(trial)}`;
  }

  const normalizedTrial = trial.toLowerCase();
  const interventionKey = intervention.toLowerCase().split(/[\s/+(]/)[0];
  if (interventionKey.length > 3 && normalizedTrial.includes(interventionKey)) {
    return `${trial} — ${condition}`;
  }
  return `${trial} — ${intervention} for ${condition}`;
}

function regimenStatusLabel(status) {
  return ({
    'record-dose': 'Dose and schedule reported in the normalized record',
    'registry-dose': 'Dose detail reconciled to linked ClinicalTrials.gov arms',
    'publication-dose': 'Dose detail reconciled to the primary publication',
    'registry-schedule': 'Schedule reported; numeric dose absent from the public registry record',
    'variable-regimen': 'No single dose applies across the included evidence',
    'dose-not-reported': 'Numeric dose not reported in the current normalized record',
    'source-mismatch': 'Do not use: source identity mismatch',
  })[status] || 'Regimen detail status unknown';
}

// A display label is not a participant count. Parse only known formats and
// retain inequality bounds separately from verified exact numeric values.
export function enrollmentFields(raw) {
  const text = String(raw ?? '').trim().replace(/(\d),(?=\d{3}\b)/g, '$1');
  const result = (nUnit, nQualifier, value = null) => ({
    nUnit, nQualifier, nReportedValue: value,
    nNumeric: nUnit === 'participants' && nQualifier === 'exact' ? value : null,
  });
  const other = text.match(/^(\d+)(\+)? (RCTs|studies|treatment courses)$/i);
  if (other) return result(/courses/i.test(text) ? 'courses' : 'studies',
    other[2] ? 'at-least' : 'exact', Number(other[1]));
  const value = text.match(/^(?:Phase \d+: )?(<|~)?(\d+)(?: in SLS-II| pooled| combined| across program| across key reports)?$/i);
  if (value) return result('participants', value[1] === '<' ? 'less-than' :
    value[1] === '~' ? 'approximate' : 'exact', Number(value[2]));
  const planned = text.match(/^(?:Phase \d+ )?(?:planned|target) ~?(\d+)$/i);
  if (planned) return result('participants', 'planned', Number(planned[1]));
  return result('unknown', 'unknown');
}

// This function is embedded in the self-contained browser release below.
export function matchesEnrollment(study, op, expected) {
  if (study.nUnit !== 'participants') return false;
  if (study.nQualifier === 'less-than' && Number.isFinite(study.nReportedValue)) {
    const upper = study.nReportedValue - 1;
    return (op === '<' && upper < expected) || (op === '<=' && upper <= expected);
  }
  const n = study.nNumeric;
  if (study.nQualifier !== 'exact' || !Number.isFinite(n)) return false;
  switch (op) {
    case '<': return n < expected;
    case '<=': return n <= expected;
    case '>': return n > expected;
    case '>=': return n >= expected;
    case ':': case '=': return n === expected;
    default: return false;
  }
}

function publicIndex(study) {
  const fields = ['domain', 'condition', 'intervention', 'displayTitle', 'trial', 'evidenceState', 'grade'];
  if (!study.auditOnly) fields.push('administration', 'target', 'year', 'category', 'design', 'n',
    'comparator', 'population', 'endpoint', 'metrics', 'finding', 'impact', 'caveats', 'status',
    'skinRelevance', 'nct', 'doi', 'citation', 'notes', 'regimenSummary', 'regimenStatusLabel',
    'sourceVerification', 'regimenDetails', 'sourceUrl', 'registryUrl');
  return fields.flatMap(key => study[key]).filter(Boolean).join(' ').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function applyEvidenceDetailCorrections(inputApp, registrySnapshot = { records: {} }) {
  const app = structuredClone(inputApp);
  app.evidenceColors ||= {};
  app.evidenceColors[QUARANTINE_STATE] = QUARANTINE_COLOR;
  const registryRecords = registrySnapshot.records || {};

  app.studies = (app.studies || []).map(original => {
    const correction = STUDY_CORRECTIONS[original.id];
    // Retain a redacted notice and its audit trail, never the rejected outcome
    // text, design, enrollment or registry metadata in the analytical record.
    const { id, condition, intervention, domain, domainColor } = original;
    const study = correction?.auditOnly
      ? { id, condition, intervention, domain, domainColor, ...correction }
      : { ...original, ...correction };
    Object.assign(study, enrollmentFields(study.n));
    if (study.auditOnly) {
      app.reconciliation ??= [];
      app.reconciliation.unshift({
        'Report section': domain,
        'Reported study/source': study.displayTitle,
        'Identifier': original.nct,
        'Disposition': 'Quarantined',
        'Evidence-map representation': 'Audit notice only',
        'Verification conclusion': study.sourceVerification,
        'Action / caveat': 'Study characteristics and outcomes excluded from analysis, comparisons and CSV. See VALOR for the separate phase 3 record.',
      });
    }
    const ids = registryIdentifiers(study.nct);
    const records = ids.map(identifier => ({ identifier, record: registryRecords[identifier] })).filter(item => item.record);
    const doseDetails = unique(records.flatMap(item => registryDoseDetails(item.record)));

    study.regimenSources = records.map(({ identifier, record }) => ({
      identifier,
      title: record.briefTitle || record.officialTitle || identifier,
      checked: record.lastUpdatePostDate || registrySnapshot.retrievedAt || 'not recorded',
      url: `https://clinicaltrials.gov/study/${identifier}`,
    }));
    study.regimenDetails = doseDetails;

    if (!study.regimenSummary) {
      if (DOSE_PATTERN.test(study.administration || '')) {
        study.regimenSummary = study.administration;
        study.regimenDetailStatus = 'record-dose';
      } else if (doseDetails.length) {
        study.regimenSummary = doseDetails.join(' ');
        study.regimenDetailStatus = 'registry-dose';
      } else if (VARIABLE_REGIMEN_PATTERN.test(`${study.design || ''} ${study.administration || ''} ${study.trial || ''}`)) {
        study.regimenSummary = `${study.administration} No single dose applies across the included evidence.`;
        study.regimenDetailStatus = 'variable-regimen';
      } else {
        study.regimenSummary = `${study.administration || 'Administration not reported.'} Numeric dose is not reported in the current normalized record.`;
        study.regimenDetailStatus = 'dose-not-reported';
      }
    }

    study.regimenStatusLabel = regimenStatusLabel(study.regimenDetailStatus);
    study.sourceVerification ||= ids.length
      ? `Linked registry identifier${ids.length === 1 ? '' : 's'}: ${ids.join(', ')}.`
      : 'No ClinicalTrials.gov identifier is recorded; use the cited primary publication or source record.';
    study.displayTitle = buildDisplayTitle(study);
    study.originalRecordLabel = study.auditOnly ? 'See reconciliation audit' : original.trial;
    study.searchText = publicIndex(study);
    return study;
  });

  const counts = {};
  for (const study of app.studies) counts[study.evidenceState] = (counts[study.evidenceState] || 0) + 1;
  app.stateCounts = { ...(app.stateCounts || {}), ...counts };
  for (const key of Object.keys(app.stateCounts)) {
    if (!counts[key]) app.stateCounts[key] = 0;
  }
  app.meta ||= {};
  app.meta.evidenceDetailRevision = '2026-08-12';
  app.meta.sourceMismatchQuarantined = counts[QUARANTINE_STATE] || 0;
  const eligible = app.studies.filter(s => !s.auditOnly);
  app.meta.directSkin = eligible.filter(s => s.skinDirect).length;
  app.meta.analyticalRecords = eligible.length;
  const tally = (rows, key) => Object.fromEntries(
    Object.entries(Object.groupBy(rows.filter(s => s[key] != null), s => s[key]))
      .map(([value, matches]) => [value, matches.length]),
  );
  app.designCounts = tally(eligible, 'designGroup');
  app.routeCounts = tally(eligible, 'routeGroup');
  app.yearCounts = tally(eligible, 'yearNum');
  for (const summary of app.domainSummaries || []) {
    const rows = app.studies.filter(s => s.domain === summary.domain);
    summary.states = tally(rows, 'evidenceState');
    summary.directSkin = rows.filter(s => s.skinDirect).length;
  }
  app.meta.regimenDetailCounts = app.studies.reduce((result, study) => {
    result[study.regimenDetailStatus] = (result[study.regimenDetailStatus] || 0) + 1;
    return result;
  }, {});
  return app;
}

export function validateEvidenceDetailRelease(app) {
  const expected = EVIDENCE_DETAIL_RELEASE_EXPECTATIONS;
  const studies = app.studies || [];
  if (studies.length !== expected.studies) {
    throw new Error(`Evidence-detail study denominator ${studies.length}; expected ${expected.studies}`);
  }

  const titles = studies.map(study => String(study.displayTitle || '').trim());
  if (titles.some(title => !title)) throw new Error('Evidence-detail release contains a blank display title');
  if (new Set(titles).size !== studies.length) {
    throw new Error('Evidence-detail release contains a duplicate display title');
  }
  if (titles.some(title => GENERIC_TITLE.test(title))) {
    throw new Error('Evidence-detail release contains a generic display title');
  }

  const actualCounts = app.meta?.regimenDetailCounts || {};
  for (const [status, expectedCount] of Object.entries(expected.regimenDetailCounts)) {
    if (actualCounts[status] !== expectedCount) {
      throw new Error(`Evidence-detail ${status} count ${actualCounts[status] ?? 0}; expected ${expectedCount}`);
    }
  }
  const unexpectedStatuses = Object.keys(actualCounts).filter(status => !(status in expected.regimenDetailCounts));
  if (unexpectedStatuses.length) {
    throw new Error(`Evidence-detail release contains unexpected regimen statuses: ${unexpectedStatuses.join(', ')}`);
  }
  const regimenDenominator = Object.values(actualCounts).reduce((sum, count) => sum + count, 0);
  if (regimenDenominator !== studies.length) {
    throw new Error(`Evidence-detail regimen denominator ${regimenDenominator}; expected ${studies.length}`);
  }
  if (app.meta?.sourceMismatchQuarantined !== expected.quarantined) {
    throw new Error(`Evidence-detail quarantine count ${app.meta?.sourceMismatchQuarantined ?? 0}; expected ${expected.quarantined}`);
  }

  const byId = new Map(studies.map(study => [study.id, study]));
  const correctedIdentityChecks = [
    ['s082-resolve-1', 'NCT03813160'],
    ['s087-phase-2-proof-of-concept', 'NCT03181893'],
    ['s116-rapids-2', ''],
    ['s148-blister', 'ISRCTN13704604'],
    ['s085-phase-2-randomized-trial', ''],
  ];
  for (const [id, expectedIdentifier] of correctedIdentityChecks) {
    const study = byId.get(id);
    if (!study || study.nct !== expectedIdentifier) {
      throw new Error(`Evidence-detail identity check failed for ${id}`);
    }
  }
  if (byId.get('s085-phase-2-randomized-trial')?.regimenDetailStatus !== 'source-mismatch') {
    throw new Error('Evidence-detail brepocitinib mismatch is not quarantined');
  }
  return app;
}

function replaceAllRequired(text, needle, replacement, label = needle) {
  if (!text.includes(needle)) throw new Error(`Dashboard evidence-detail transform could not find ${label}`);
  return text.split(needle).join(replacement);
}

export function enhanceDashboardHtml(sourceHtml, registrySnapshot = { records: {} }) {
  const match = sourceHtml.match(DATA_PATTERN);
  if (!match) throw new Error('Dashboard evidence-detail transform could not locate embedded data');
  const app = applyEvidenceDetailCorrections(JSON.parse(match[2]), registrySnapshot);
  let html = sourceHtml.replace(DATA_PATTERN, `$1${JSON.stringify(app)}$3`);

  const styles = `
.study-route { -webkit-line-clamp: 4; }
.study-regimen-label { display: block; margin-bottom: 3px; color: var(--muted-2); font-size: 9px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; }
.regimen-status { display: inline-flex; align-items: center; width: fit-content; margin-top: 7px; padding: 3px 7px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface-2); color: var(--muted); font-size: 9px; font-weight: 700; }
.regimen-status.source-mismatch { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
.regimen-detail-list { margin: 9px 0 0; padding-left: 18px; color: var(--muted); font-size: 11px; }
.source-verification-warning { color: #991b1b; font-weight: 700; }
`;
  html = replaceAllRequired(html, '</style>', `${styles}</style>`, 'closing style tag');

  html = replaceAllRequired(html, 'highlight(s.trial)', 'highlight(s.displayTitle)', 'highlighted trial labels');
  html = replaceAllRequired(html, 'escapeHtml(s.trial)', 'escapeHtml(s.displayTitle)', 'escaped trial labels');
  html = html.split('${s.trial}').join('${s.displayTitle}');
  html = replaceAllRequired(html, 'highlight(s.administration)', 'highlight(s.regimenSummary)', 'highlighted administration text');
  html = replaceAllRequired(html, 'escapeHtml(s.administration)', 'escapeHtml(s.regimenSummary)', 'escaped administration text');
  html = html.split('${s.administration}').join('${s.regimenSummary}');
  html = html.split('s=>s.administration').join('s=>s.regimenSummary');
  html = html.split("'Administration'").join("'Study regimen'");
  html = html.split('Administration:').join('Study regimen:');
  html = html.split('Intervention / route').join('Intervention / study regimen');

  const plainRegimen = '<div class="study-route">${highlight(s.regimenSummary)}</div>';
  if (html.includes(plainRegimen)) {
    html = html.split(plainRegimen).join('<div class="study-route"><span class="study-regimen-label">Study regimen</span>${highlight(s.regimenSummary)}</div><div class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</div>');
  } else {
    html = html.replace(/<div class="study-route">\$\{highlight\(s\.regimenSummary\)\}<\/div>/g, '<div class="study-route"><span class="study-regimen-label">Study regimen</span>${highlight(s.regimenSummary)}</div><div class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</div>');
  }

  const detailSection = '<section class="detail-section"><h3>Administration</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
  const renamedDetailSection = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}<br><span class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</span></p>${s.regimenDetails?.length?`<ul class="regimen-detail-list">${s.regimenDetails.map(detail=>`<li>${escapeHtml(detail)}</li>`).join(\'\')}</ul>`:\'\'}</section>';
  if (html.includes(detailSection)) html = html.replace(detailSection, renamedDetailSection);
  else {
    const alreadyRenamed = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
    if (html.includes(alreadyRenamed)) html = html.replace(alreadyRenamed, renamedDetailSection);
  }

  const notesMetadata = '<div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  const verificationMetadata = '<div class="metadata-key">Original record label</div><div>${escapeHtml(s.originalRecordLabel||\'—\')}</div><div class="metadata-key">Source verification</div><div class="${s.regimenDetailStatus===\'source-mismatch\'?\'source-verification-warning\':\'\'}">${escapeHtml(s.sourceVerification||\'—\')}</div><div class="metadata-key">Regimen provenance</div><div>${escapeHtml(s.regimenStatusLabel||\'—\')}</div><div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  if (html.includes(notesMetadata)) html = html.replace(notesMetadata, verificationMetadata);
  else if (html.includes('Verification notes')) html = html.replace('Verification notes', 'Source verification / notes');

  html = html.replaceAll("'Negative / Neutral','Critical / Retracted'];",
    "'Negative / Neutral','Critical / Retracted','Source mismatch / Quarantined'];");
  html = html.replace(
    "const fields=['trial','year'",
    "const fields=['displayTitle','trial','year'",
  );
  html = html.replace(
    "'intervention','administration','target'",
    "'intervention','regimenSummary','regimenDetailStatus','administration','target'",
  );
  html = html.replace(
    "'citation','sourceUrl','registryUrl'",
    "'citation','sourceVerification','sourceUrl','registryUrl'",
  );

  if (html.includes('function queryMatch(')) {
    const replace = (before, after) => { html = replaceAllRequired(html, before, after); };
    replace('drug:JAK', 'target:JAK');
    replace('function queryMatch(', matchesEnrollment.toString().replaceAll('\r\n', '\n') + '\nfunction queryMatch(');
    replace("const actual=n.field==='year'?study.yearNum:study.nNumeric; if(!compareNumeric(actual,n.op,n.value))",
      "const matches = n.field === 'year' ? Number.isFinite(study.yearNum) && compareNumeric(study.yearNum,n.op,n.value) : matchesEnrollment(study,n.op,n.value); if(!matches)");
    replace('if(state.yearMin&&s.yearNum<state.yearMin)',
      'if((state.yearMin||state.yearMax)&&!Number.isFinite(s.yearNum))continue; if(state.yearMin&&s.yearNum<state.yearMin)');
    replace('b.nNumeric-a.nNumeric', '(b.nNumeric??-1)-(a.nNumeric??-1)');
    replace('Largest study first', 'Largest exact participant count first');
    replace('year&gt;=2022 n&gt;=100</span>', 'year&gt;=2022 n&gt;=100</span><p>Use n for exact participant counts. A bound such as &lt;100 matches only when it guarantees the comparison. Estimates, targets, unknowns, study counts and treatment courses are excluded.</p>');
    replace('Search all 26 study fields, combine filters, bookmark studies, compare up to four records, and export the current result set.',
      'Search and bookmark records. The redacted quarantine notice is excluded from comparisons and CSV exports.');
    replace('214 studies/programs', '214 records including 1 quarantine notice');
    replace("'Studies / programs'", "'Records incl. notices'");
    replace('data-compare="${s.id}"', '${s.auditOnly ? \'disabled aria-label="Unavailable for comparisons"\' : \'data-compare="\'+s.id+\'"\'}');
    replace('function toggleCompare(id){', 'function toggleCompare(id){ if(byId.get(id)?.auditOnly)return;');
    replace("s.skinDirect?'Direct / strong':'Systemic or indirect'", "s.auditOnly?'Unverified':s.skinDirect?'Direct / strong':'Systemic or indirect'");
    replace('escapeHtml(s.designGroup)', "escapeHtml(s.designGroup || 'Unverified')");
    replace("const rows=state.currentResults;", "const rows=state.currentResults.filter(s=>!s.auditOnly); if(!rows.length){showToast('No eligible records to export');return;}");
    replace("'design','n','comparator'", "'design','n','nNumeric','nUnit','nQualifier','nReportedValue','comparator'");
    // The row itself opens details, but its action buttons must dispatch first.
    replace("if(study){openDetail", "if(study&&!e.target.closest('[data-compare],[data-favorite]')){openDetail");
  }
  if (!html.includes('regimenDetailStatus') || !html.includes('displayTitle') || !html.includes('Source verification')) {
    throw new Error('Dashboard evidence-detail transform failed its output contract');
  }
  return html;
}
