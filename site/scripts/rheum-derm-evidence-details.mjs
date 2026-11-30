import path from 'node:path';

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
    trial: 'Brepocitinib adult dermatomyositis phase 2 record — quarantined',
    displayTitle: 'Brepocitinib for adult dermatomyositis — quarantined source-mismatched record',
    administration: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenSummary: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenDetailStatus: 'source-mismatch',
    category: 'Unverified — source mismatch',
    design: 'Unverified — quarantined source mismatch',
    designGroup: 'Other / mixed design',
    n: 'Unverified',
    nNumeric: 0,
    comparator: 'Unverified — quarantined',
    population: 'Unverified — quarantined',
    endpoint: 'Unverified — quarantined',
    year: 'Unverified',
    yearNum: 0,
    grade: 'U',
    skinDirect: false,
    skinRelevance: 'Unverified — record quarantined pending a matching primary source.',
    status: 'Quarantined pending a correct primary source; excluded from efficacy interpretation.',
    evidenceState: QUARANTINE_STATE,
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
  's066-willow-elowen-program': {
    nNumeric: 400,
  },
  's111-phase-2-and-resolve-1': {
    trial: 'Lenabasum SSc program: phase 2 and RESOLVE-1',
    administration: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenSummary: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenDetailStatus: 'registry-dose',
    nNumeric: 365,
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
  const armDetails = arms.flatMap(arm => {
    const desc = String(arm?.description || '').replace(/\s+/g, ' ').trim();
    const label = String(arm?.label || '').replace(/\s+/g, ' ').trim();
    if (DOSE_PATTERN.test(desc)) return [desc];
    if (DOSE_PATTERN.test(label)) return [desc ? `${label}: ${desc}` : label];
    return [];
  });
  const interventionDetails = interventions
    .flatMap(item => [item?.description, item?.name])
    .map(value => String(value || '').replace(/\s+/g, ' ').trim())
    .filter(description => DOSE_PATTERN.test(description));
  return unique([...armDetails, ...interventionDetails]);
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

export function applyEvidenceDetailCorrections(inputApp, registrySnapshot = { records: {} }) {
  const app = structuredClone(inputApp);
  app.evidenceColors ||= {};
  app.evidenceColors[QUARANTINE_STATE] = QUARANTINE_COLOR;
  const registryRecords = registrySnapshot.records || {};

  app.studies = (app.studies || []).map(original => {
    const study = { ...original, ...(STUDY_CORRECTIONS[original.id] || {}) };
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
    study.originalRecordLabel = original.trial;
    study.searchText = (
      study.regimenDetailStatus === 'source-mismatch' || study.evidenceState === QUARANTINE_STATE
        ? [
            study.domain,
            study.condition,
            study.intervention,
            study.displayTitle,
            study.trial,
            study.category,
            study.evidenceState,
            study.regimenSummary,
            study.regimenStatusLabel,
            study.metrics,
            study.finding,
            study.impact,
            study.caveats,
            study.citation,
            study.sourceVerification,
            study.notes,
          ]
        : [
            original.searchText,
            study.displayTitle,
            study.regimenSummary,
            study.regimenStatusLabel,
            study.sourceVerification,
            ...study.regimenDetails,
          ]
    ).filter(Boolean).join(' ').toLowerCase();
    return study;
  });

  const counts = {};
  for (const study of app.studies) counts[study.evidenceState] = (counts[study.evidenceState] || 0) + 1;
  app.stateCounts = { ...(app.stateCounts || {}), ...counts };
  for (const key of Object.keys(app.stateCounts)) {
    if (!counts[key]) app.stateCounts[key] = 0;
  }

  app.domainSummaries = (app.domainSummaries || []).map(summary => {
    const domainStudies = app.studies.filter(study => study.domain === summary.domain);
    const states = {};
    let directSkin = 0;
    let emerging = 0;
    let negative = 0;
    for (const study of domainStudies) {
      states[study.evidenceState] = (states[study.evidenceState] || 0) + 1;
      if (study.skinDirect) directSkin += 1;
      if (study.evidenceState === 'Emerging / Active') emerging += 1;
      if (study.evidenceState === 'Negative / Neutral' || study.evidenceState === 'Critical / Retracted') negative += 1;
    }
    return {
      ...summary,
      count: domainStudies.length,
      directSkin,
      emerging,
      negative,
      states,
    };
  });

  app.meta ||= {};
  app.meta.evidenceDetailRevision = '2026-08-12';
  app.meta.sourceMismatchQuarantined = counts[QUARANTINE_STATE] || 0;
  app.meta.directSkin = app.studies.filter(study => study.skinDirect).length;
  app.meta.clinicalFacultyReview = 'Not performed';
  app.meta.downloads = {
    csv: 'rheum-derm-evidence-map-2026-08-12.csv',
    tsv: 'rheum-derm-evidence-map-2026-08-12.tsv',
    json: 'rheum-derm-evidence-map-2026-08-12.json',
    guide: 'rheum-derm-methods-audit-2026-08-12.md',
  };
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

  const dmSummary = (app.domainSummaries || []).find(summary => summary.domain === 'Dermatomyositis');
  if (
    !dmSummary ||
    dmSummary.states?.[QUARANTINE_STATE] !== 1 ||
    dmSummary.states?.['Observational / Supportive'] !== 4
  ) {
    throw new Error('Evidence-detail Dermatomyositis domainSummary is out of sync with quarantined record');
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

const EXPORT_FIELDS = [
  'id',
  'displayTitle',
  'trial',
  'year',
  'domain',
  'condition',
  'intervention',
  'regimenSummary',
  'regimenDetailStatus',
  'regimenStatusLabel',
  'target',
  'design',
  'n',
  'comparator',
  'population',
  'endpoint',
  'metrics',
  'finding',
  'impact',
  'caveats',
  'grade',
  'evidenceState',
  'status',
  'skinRelevance',
  'doi',
  'nct',
  'citation',
  'sourceVerification',
  'sourceUrl',
  'registryUrl',
];

function safeDelimitedValue(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  return /^[=+\-@\t]/.test(str) ? `'${str}` : str;
}

export function buildDownloadArtifacts(app) {
  const downloads = app.meta?.downloads || {};
  const studies = app.studies || [];
  const csvQuote = value => `"${safeDelimitedValue(value).replace(/"/g, '""')}"`;
  const csv = [
    EXPORT_FIELDS.join(','),
    ...studies.map(study => EXPORT_FIELDS.map(field => csvQuote(study[field])).join(',')),
  ].join('\n') + '\n';

  const tsvCell = value => safeDelimitedValue(value).replace(/\t/g, ' ');
  const tsv = [
    EXPORT_FIELDS.join('\t'),
    ...studies.map(study => EXPORT_FIELDS.map(field => tsvCell(study[field])).join('\t')),
  ].join('\n') + '\n';

  const jsonStudies = studies.map(({ searchText: _omitSearchText, ...rest }) => rest);
  const json = JSON.stringify({
    meta: app.meta,
    domainSummaries: app.domainSummaries,
    stateCounts: app.stateCounts,
    studies: jsonStudies,
    reconciliation: app.reconciliation || [],
  }, null, 2) + '\n';

  const domainLines = (app.domainSummaries || [])
    .map(summary => `| ${summary.domain} | ${summary.count} | ${summary.directSkin} | ${summary.emerging} | ${summary.negative} | ${summary.states?.[QUARANTINE_STATE] || 0} |`)
    .join('\n');
  const methodLines = (app.methods || [])
    .map(method => `### ${method.section}\n\n${method.details}\n`)
    .join('\n');
  const alertLines = (app.alerts || [])
    .map(alert => `- ${alert}`)
    .join('\n');

  const guide = [
    '# Rheum–Derm Clinical Trials Evidence Dashboard — Methods & Audit Note',
    '',
    `- **Dataset cutoff:** ${app.meta?.version || '2026-07-28'}`,
    `- **Regimen & provenance revision:** ${app.meta?.evidenceDetailRevision || '2026-08-12'}`,
    `- **Clinical faculty review:** ${app.meta?.clinicalFacultyReview || 'Not performed'} (required before treating normalized regimen text as clinically approved content)`,
    `- **Total studies / programs:** ${studies.length}`,
    `- **Source-mismatch quarantined records:** ${app.meta?.sourceMismatchQuarantined ?? 0}`,
    '',
    '## Domain Summary',
    '',
    '| Domain | Studies | Direct Skin | Emerging | Negative / Retracted | Quarantined |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    domainLines,
    '',
    '## Critical Interpretation Alerts',
    '',
    alertLines,
    '',
    '## Methods & Limitations',
    '',
    methodLines,
  ].join('\n');

  return {
    [downloads.csv || 'rheum-derm-evidence-map-2026-08-12.csv']: csv,
    [downloads.tsv || 'rheum-derm-evidence-map-2026-08-12.tsv']: tsv,
    [downloads.json || 'rheum-derm-evidence-map-2026-08-12.json']: json,
    [downloads.guide || 'rheum-derm-methods-audit-2026-08-12.md']: guide,
  };
}

export function resolveSafeDashboardArtifactPath(baseDir, filename) {
  const raw = String(filename || '');
  if (!raw || raw.includes('\0') || raw.includes('/') || raw.includes('\\') || raw === '.' || raw === '..' || raw.includes('..')) {
    throw new Error(`Unsafe dashboard export filename: ${raw}`);
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, raw);
  const rel = path.relative(resolvedBase, resolvedTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Dashboard export path escaped target directory: ${raw}`);
  }
  return resolvedTarget;
}

function replaceLiteral(text, needle, replacement) {
  return text.includes(needle) ? text.split(needle).join(replacement) : text;
}

function replaceAllRequired(text, needle, replacement, label = needle) {
  if (!text.includes(needle)) throw new Error(`Dashboard evidence-detail transform could not find ${label}`);
  return text.split(needle).join(replacement);
}

export function enhanceDashboardHtml(sourceHtml, registrySnapshot = { records: {} }) {
  const match = sourceHtml.match(DATA_PATTERN);
  if (!match) throw new Error('Dashboard evidence-detail transform could not locate embedded data');
  const app = applyEvidenceDetailCorrections(JSON.parse(match[2]), registrySnapshot);
  const serializedApp = JSON.stringify(app).replace(/</g, '\\u003c');
  let html = sourceHtml.replace(DATA_PATTERN, () => `${match[1]}${serializedApp}${match[3]}`);
  const isFullDashboard = html.includes('id="overviewView"');
  const patch = (needle, replacement, label) => (
    isFullDashboard ? replaceAllRequired(html, needle, replacement, label) : replaceLiteral(html, needle, replacement)
  );

  // Keep shipped public HTML compliant with site/src/security/frontend-design-contract.test.ts.
  html = html.replace(/#0f766e/gi, '#115e59');
  html = html.replace(/#7c3aed/gi, '#6d28d9');
  html = replaceLiteral(
    html,
    'font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;',
    'font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;',
  );
  html = html.replace(/backdrop-filter:\s*blur\([^)]+\);\s*/gi, '');

  const styles = `
:root { --muted-2: #556173; }
html[data-theme="dark"] { --muted-2: #9ab0c7; }
.study-route { -webkit-line-clamp: 4; }
.study-regimen-label { display: block; margin-bottom: 3px; color: var(--muted-2); font-size: 10px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; }
.regimen-status { display: inline-flex; align-items: center; width: fit-content; margin-top: 7px; padding: 3px 7px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface-2); color: var(--muted); font-size: 10px; font-weight: 700; }
.regimen-status.source-mismatch { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
.regimen-detail-list { margin: 9px 0 0; padding-left: 18px; color: var(--muted); font-size: 11px; }
.source-verification-warning { color: #991b1b; font-weight: 700; }
.clinical-disclaimer, .detail-disclaimer { margin: 0 0 18px; padding: 12px 15px; border: 1px solid #f59e0b; border-left: 4px solid #b45309; border-radius: 12px; background: #fffbeb; color: #78350f; font-size: 13px; line-height: 1.45; }
html[data-theme="dark"] .clinical-disclaimer, html[data-theme="dark"] .detail-disclaimer { border-color: #b45309; background: #2b2110; color: #fde68a; }
.domain-bar-row:focus-visible, .domain-card:focus-visible, .spotlight-card:focus-visible, .study-table tbody tr:focus-visible { outline: 3px solid rgba(37,99,235,.35); outline-offset: 2px; }
.sidebar-mobile-head { display: none; align-items: center; justify-content: space-between; gap: 10px; margin: 0 4px 14px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
@media (max-width: 1050px) { .sidebar { z-index: 60; } .sidebar-mobile-head { display: flex; } }
.compare-tray.visible { bottom: 68px; }
.site-tools { position: fixed; right: 18px; bottom: 18px; z-index: 40; }
.site-tools a { display: inline-flex; align-items: center; min-height: 36px; padding: 8px 12px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); color: var(--navy); box-shadow: var(--shadow-md); font-size: 12px; font-weight: 700; text-decoration: none; }
.site-tools a:hover { background: var(--surface-2); }
@media (max-width: 640px) { .site-tools { right: 10px; bottom: 10px; } .site-tools a { min-height: 34px; padding: 6px 9px; font-size: 11px; } }
@media print { .site-tools { display: none !important; } }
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

  html = patch(
    '<tr data-study="${s.id}">',
    '<tr data-study="${s.id}" tabindex="0">',
    'table row tabindex',
  );
  html = patch(
    '<td><strong>${highlight(s.intervention)}</strong><div class="table-secondary">${highlight(s.regimenSummary)}</div></td>',
    '<td><strong>${highlight(s.intervention)}</strong><div class="table-secondary">${highlight(s.regimenSummary)}</div><div class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</div></td>',
    'table provenance pill',
  );

  const detailSection = '<section class="detail-section"><h3>Administration</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
  const renamedDetailSection = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}<br><span class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</span></p>${s.regimenDetails?.length?`<ul class="regimen-detail-list">${s.regimenDetails.map(detail=>`<li>${escapeHtml(detail)}</li>`).join(\'\')}</ul>`:\'\'}</section>';
  if (html.includes(detailSection)) html = replaceLiteral(html, detailSection, renamedDetailSection);
  else {
    const alreadyRenamed = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
    if (html.includes(alreadyRenamed)) html = replaceLiteral(html, alreadyRenamed, renamedDetailSection);
  }

  html = patch(
    '<div class="detail-badges">${domainBadge(s)}${stateBadge(s)}${badge(s.category,\'neutral\')}${badge(s.grade||\'Unrated\',\'neutral\')}</div>',
    '<div class="detail-badges">${domainBadge(s)}${stateBadge(s)}${badge(s.category,\'neutral\')}${badge(s.grade||\'Unrated\',\'neutral\')}</div><div class="detail-disclaimer" role="note"><strong>Unreviewed educational summary:</strong> Clinical faculty review has not been performed; verify current product labels and primary publications before clinical use.</div>',
    'detail modal disclaimer',
  );

  const notesMetadata = '<div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  const verificationMetadata = '<div class="metadata-key">Original record label</div><div>${escapeHtml(s.originalRecordLabel||\'—\')}</div><div class="metadata-key">Source verification</div><div class="${s.regimenDetailStatus===\'source-mismatch\'?\'source-verification-warning\':\'\'}">${escapeHtml(s.sourceVerification||\'—\')}</div><div class="metadata-key">Regimen provenance</div><div>${escapeHtml(s.regimenStatusLabel||\'—\')}</div><div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  if (html.includes(notesMetadata)) html = replaceLiteral(html, notesMetadata, verificationMetadata);
  else if (html.includes('Verification notes')) html = replaceLiteral(html, 'Verification notes', 'Source verification / notes');

  // RDCT-02: single shared EVIDENCE_STATE_ORDER across donut, domain cards, and sidebar filters.
  const stateListLiteral = "['Landmark / Pivotal','Comparative / Randomized','Emerging / Active','Observational / Supportive','Negative / Neutral','Critical / Retracted']";
  const enhancedStateListLiteral = "['Landmark / Pivotal','Comparative / Randomized','Emerging / Active','Observational / Supportive','Negative / Neutral','Critical / Retracted','Source mismatch / Quarantined']";
  html = replaceAllRequired(html, `const order = ${stateListLiteral};`, `const order = ${enhancedStateListLiteral};`, 'donut state order');
  html = patch(`const stateOrder = ${stateListLiteral};`, `const stateOrder = ${enhancedStateListLiteral};`, 'domain/filter stateOrder');

  // RDCT-03: valid downloadable open exports in Methods & audit.
  html = patch(
    '<p>These links work when the dashboard is opened from the extracted package.</p>',
    '<p>Open exports generated from the 214-study evidence map and 2026-08-12 provenance revision.</p>',
    'methods download description',
  );
  html = patch(
    "const d=APP.meta.downloads;const cards=[['Evidence workbook','Complete 214-row evidence map',d.workbook],['Anki deck','642-card APKG',d.anki],['Anki TSV','Editable import fallback',d.tsv],['Deck guide','Import and interpretation notes',d.guide]];",
    "const d=APP.meta.downloads;const cards=[['Evidence CSV','Complete 214-study CSV export',d.csv],['Evidence TSV','Tab-delimited import export',d.tsv],['Evidence JSON','Full dataset and audit JSON',d.json],['Methods & audit note','Summary, caveats, and review status',d.guide]];",
    'methods download cards',
  );

  // RDCT-04: single-pass highlight() immune to HTML tag/entity corruption.
  html = patch(
    "function highlight(text) { const free=parseQuery(state.query).free.filter(t=>t.length>1); let out=escapeHtml(text); free.slice(0,5).forEach(term=>{ const safe=term.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'); out=out.replace(new RegExp(`(${safe})`,'ig'),'<mark>$1</mark>'); }); return out; }",
    "function highlight(text) { const raw=String(text??''); const terms=[...new Set(parseQuery(state.query).free.filter(t=>t.length>1))].slice(0,5).sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&')); if(!terms.length)return escapeHtml(raw); const re=new RegExp(`(${terms.join('|')})`,'ig'); let out=''; let last=0; for(const m of raw.matchAll(re)){ const idx=m.index??0; if(idx>last)out+=escapeHtml(raw.slice(last,idx)); out+=`<mark>${escapeHtml(m[0])}</mark>`; last=idx+m[0].length; } if(last<raw.length)out+=escapeHtml(raw.slice(last)); return out; }",
    'single-pass highlight()',
  );

  // RDCT-05: top-level unreviewed-dataset disclaimer & accurate hero/sidebar metadata.
  html = patch(
    '<div class="hero-kicker">Verified evidence map · 2026-07-28</div>',
    '<div class="hero-kicker">Educational evidence synthesis · Cutoff 2026-07-28 · Revised 2026-08-12</div>',
    'hero kicker',
  );
  html = patch(
    '<span>160 bibliographic citations</span>',
    '<span>213 primary/registry citations</span>',
    'hero citation count',
  );
  html = patch(
    'Search all 26 study fields, combine filters, bookmark studies, compare up to four records, and export the current result set.',
    'Search all study fields, combine filters, bookmark studies, compare up to four records, and export the current result set.',
    'studiesView description',
  );
  html = patch(
    '<div class="sidebar-footer">Dataset current through <strong>2026-07-28</strong><br>Source workbook SHA-256:<br><span id="sourceSha" class="mono"></span></div>',
    '<div class="sidebar-footer">Dataset cutoff <strong>2026-07-28</strong> · Regimen revision <strong>2026-08-12</strong><br>Clinical faculty review: <strong>Not performed</strong><br>Source workbook SHA-256:<br><span id="sourceSha" class="mono"></span></div>',
    'sidebar footer',
  );
  html = patch(
    '<div id="kpiGrid" class="kpi-grid"></div>',
    '<div class="clinical-disclaimer" role="note"><strong>Educational synthesis — clinical faculty review not performed.</strong> Regimen summaries reflect automated ClinicalTrials.gov and primary-publication reconciliation through 2026-08-12; do not treat normalized text as clinically approved or patient-specific prescribing guidance.</div>\n      <div id="kpiGrid" class="kpi-grid"></div>',
    'overview disclaimer',
  );

  // RDCT-08: safe URL scheme validation + rel="noopener noreferrer" + formula-safe CSV export.
  html = patch(
    "function linkButton(url,label){return url?`<a class=\"button small\" href=\"${escapeHtml(url)}\" target=\"_blank\" rel=\"noopener\">${escapeHtml(label)} ${icons.external}</a>`:'';}",
    "function linkButton(url,label){if(!url)return '';try{const u=new URL(String(url));if(u.protocol!=='http:'&&u.protocol!=='https:')return '';return `<a class=\"button small\" href=\"${escapeHtml(u.href)}\" target=\"_blank\" rel=\"noopener noreferrer\">${escapeHtml(label)} ${icons.external}</a>`;}catch(_){return '';}}",
    'linkButton()',
  );
  html = patch(
    "const quote=v=>'\"'+String(v??'').replace(/\"/g,'\"\"')+'\"';",
    "const quote=v=>{const s=String(v??'');const safe=/^[=+\\-@\\t\\r]/.test(s)?\"'\"+s:s;return '\"'+safe.replace(/\"/g,'\"\"')+'\"';};",
    'exportCsv() quote helper',
  );

  // RDCT-09 & RDCT-10: keyboard accessibility, mobile sidebar close, field prefixes, nNumeric guard, page tools nav.
  html = patch(
    '<aside id="sidebar" class="sidebar" aria-label="Dashboard navigation and filters">',
    '<aside id="sidebar" class="sidebar" aria-label="Dashboard navigation and filters">\n    <div class="sidebar-mobile-head"><span class="sidebar-title" style="margin:0">Navigation &amp; filters</span><button id="closeSidebarButton" class="icon-button" type="button" aria-label="Close navigation and filters">×</button></div>',
    'mobile sidebar close button',
  );
  html = patch(
    'data-domain="${escapeHtml(d.domain)}" tabindex="0">',
    'data-domain="${escapeHtml(d.domain)}" tabindex="0" role="button">',
    'domain card role=button',
  );
  html = patch(
    '<article class="spotlight-card" data-study="${s.id}">',
    '<article class="spotlight-card" data-study="${s.id}" tabindex="0" role="button">',
    'spotlight card keyboard attributes',
  );
  html = patch(
    "m=token.match(/^(domain|condition|trial|drug|intervention|target|endpoint|status|state|route|design|grade|citation):(.+)$/i);",
    "m=token.match(/^(domain|condition|trial|drug|intervention|target|endpoint|status|state|route|design|grade|citation|nct|doi|provenance):(.+)$/i);",
    'structured search prefixes',
  );
  html = patch(
    "function fieldValue(study, field) { const map={domain:'domain',condition:'condition',trial:'trial',drug:'intervention',intervention:'intervention',target:'target',endpoint:'endpoint',status:'status',state:'evidenceState',route:'administration',design:'design',grade:'grade',citation:'citation'}; return normalize(study[map[field]]||''); }",
    "function fieldValue(study, field) { if(field==='trial')return normalize(`${study.displayTitle||''} ${study.trial||''}`); if(field==='route')return normalize(`${study.regimenSummary||''} ${study.administration||''}`); const map={domain:'domain',condition:'condition',drug:'intervention',intervention:'intervention',target:'target',endpoint:'endpoint',status:'status',state:'evidenceState',design:'design',grade:'grade',citation:'citation',nct:'nct',doi:'doi',provenance:'regimenStatusLabel'}; return normalize(study[map[field]]||''); }",
    'fieldValue() mapping',
  );
  html = patch(
    "for (const n of parsed.numeric) { const actual=n.field==='year'?study.yearNum:study.nNumeric; if(!compareNumeric(actual,n.op,n.value)) return {match:false,score:0}; }",
    "for (const n of parsed.numeric) { const actual=n.field==='year'?study.yearNum:study.nNumeric; if(n.field==='n'&&!actual) return {match:false,score:0}; if(!compareNumeric(actual,n.op,n.value)) return {match:false,score:0}; }",
    'nNumeric missing sample-size guard',
  );
  html = patch(
    "$('#mobileFilterButton').onclick=()=>$('#sidebar').classList.toggle('open');$('#openFiltersButton').onclick=()=>$('#sidebar').classList.add('open');",
    "$('#mobileFilterButton').onclick=()=>$('#sidebar').classList.toggle('open');$('#openFiltersButton').onclick=()=>$('#sidebar').classList.add('open');if($('#closeSidebarButton'))$('#closeSidebarButton').onclick=()=>$('#sidebar').classList.remove('open');document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button,a,input,select,textarea')){const t=e.target.closest('.domain-bar-row,.domain-card,.spotlight-card,tr[data-study]');if(t){e.preventDefault();t.click();}}if(e.key==='Escape'&&$('#sidebar').classList.contains('open'))$('#sidebar').classList.remove('open');});",
    'keyboard delegation and sidebar close',
  );
  html = patch(
    '</body>',
    '<nav class="site-tools" role="toolbar" aria-label="Page tools"><a href="/apps">← Back to apps</a></nav>\n</body>',
    'site-tools navigation bar',
  );

  html = patch(
    "const fields=['trial','year'",
    "const fields=['displayTitle','trial','year'",
    'exportCsv() displayTitle field',
  );
  html = patch(
    "'intervention','administration','target'",
    "'intervention','regimenSummary','regimenDetailStatus','administration','target'",
    'exportCsv() regimen fields',
  );
  html = patch(
    "'citation','sourceUrl','registryUrl'",
    "'citation','sourceVerification','sourceUrl','registryUrl'",
    'exportCsv() sourceVerification field',
  );

  if (!html.includes('regimenDetailStatus') || !html.includes('displayTitle') || !html.includes('Source verification')) {
    throw new Error('Dashboard evidence-detail transform failed its output contract');
  }
  return html;
}
