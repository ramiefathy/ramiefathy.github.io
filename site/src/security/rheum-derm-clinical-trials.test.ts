import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import {
  applyEvidenceDetailCorrections,
  buildDownloadArtifacts,
  enhanceDashboardHtml,
  resolveSafeDashboardArtifactPath,
  validateEvidenceDetailRelease,
} from '../../scripts/rheum-derm-evidence-details.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_ROOT = path.resolve(__dirname, '../..')
const DASHBOARD_DIR = path.join(SITE_ROOT, 'public', 'apps', 'rheum-derm-clinical-trials')
const INDEX_PATH = path.join(DASHBOARD_DIR, 'index.html')

function loadRuntimeHelpers(runtimeScript: string) {
  const lines = runtimeScript.split('\n')
  const escapeLine = lines.find(l => l.startsWith('const escapeHtml ='))
  const normLine = lines.find(l => l.startsWith('const normalize ='))
  const highlightLine = lines.find(l => l.startsWith('function highlight(text)'))
  const linkButtonLine = lines.find(l => l.startsWith('function linkButton('))
  const tokStart = runtimeScript.indexOf('function tokenizeQuery(query)')
  const matchEnd = runtimeScript.indexOf('function filteredStudies()')
  if (!escapeLine || !normLine || !highlightLine || !linkButtonLine || tokStart < 0 || matchEnd <= tokStart) {
    throw new Error('Could not extract runtime helpers from dashboard HTML')
  }
  return vm.runInNewContext(
    `(() => {
      const state = { query: '' };
      const icons = { external: '<svg></svg>' };
      ${escapeLine}
      ${normLine}
      ${runtimeScript.slice(tokStart, matchEnd)}
      ${highlightLine}
      ${linkButtonLine}
      return {
        highlight,
        linkButton,
        parseQuery,
        fieldValue,
        queryMatch,
        setQuery: q => { state.query = q; },
      };
    })()`,
    { URL }
  ) as {
    highlight: (text: string) => string
    linkButton: (url: string, label: string) => string
    parseQuery: (query: string) => unknown
    fieldValue: (study: Record<string, unknown>, field: string) => string
    queryMatch: (study: Record<string, unknown>, parsed: unknown) => { match: boolean; score: number }
    setQuery: (q: string) => void
  }
}

describe('Rheum–Derm Clinical Trials Evidence Dashboard remediation contract', () => {
  const html = fs.readFileSync(INDEX_PATH, 'utf8')
  const dataMatch = html.match(/<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/)
  const app = dataMatch ? JSON.parse(dataMatch[1]) : null
  const lastScriptStart = html.lastIndexOf('<script>')
  const lastScriptEnd = html.lastIndexOf('</script>')
  const runtimeScript = html.slice(lastScriptStart + 8, lastScriptEnd)
  const runtimeHelpers = loadRuntimeHelpers(runtimeScript)

  it('ships a self-contained assembled dashboard without obsolete part-*.txt fragments or broken shard loaders', () => {
    const files = fs.readdirSync(DASHBOARD_DIR)
    expect(files.filter(name => /^part-.*\.txt$/i.test(name))).toEqual([])
    expect(html).not.toContain('dashboard.0.b64')
    expect(html).toContain('role="toolbar" aria-label="Page tools"')
    expect(dataMatch).toBeTruthy()
    expect(() => validateEvidenceDetailRelease(app)).not.toThrow()
  })

  it('keeps runtime JavaScript syntactically valid and free of unescaped </script> inside JSON', () => {
    expect(dataMatch?.[1]).not.toMatch(/<\/script/i)
    expect(lastScriptStart).toBeGreaterThan(-1)
    expect(() => new vm.Script(runtimeScript)).not.toThrow()
  })

  it('includes Source mismatch / Quarantined in domainSummaries, donut, domain cards, and sidebar filters', () => {
    const dm = app.domainSummaries.find((d: { domain: string }) => d.domain === 'Dermatomyositis')
    expect(dm?.states['Observational / Supportive']).toBe(4)
    expect(dm?.states['Source mismatch / Quarantined']).toBe(1)

    const stateOrderMatchCount = html.split("'Source mismatch / Quarantined'").length - 1
    expect(stateOrderMatchCount).toBeGreaterThanOrEqual(3)
  })

  it('ships exact drift-free files on disk matching buildDownloadArtifacts() output for all 4 downloads', () => {
    const expectedArtifacts = buildDownloadArtifacts(app)
    const downloads = app.meta?.downloads || {}
    for (const key of ['csv', 'tsv', 'json', 'guide']) {
      const filename = downloads[key]
      expect(typeof filename).toBe('string')
      const fullPath = resolveSafeDashboardArtifactPath(DASHBOARD_DIR, filename)
      expect(fs.existsSync(fullPath), `Missing download artifact: ${filename}`).toBe(true)
      const diskContent = fs.readFileSync(fullPath, 'utf8')
      expect(diskContent).toBe(expectedArtifacts[filename])
    }
  })

  it('quarantines s085 completely: strips suppressed efficacy narrative, unverified fields, and export searchText', () => {
    const s085 = app.studies.find((s: { id: string }) => s.id === 's085-phase-2-randomized-trial')
    expect(s085).toBeDefined()
    expect(s085.n).toBe('Unverified')
    expect(s085.nNumeric).toBe(0)
    expect(s085.skinDirect).toBe(false)
    expect(s085.searchText).not.toMatch(/improved|cdasi-a|placebo|\b47\b/i)

    expect(runtimeHelpers.queryMatch(s085, runtimeHelpers.parseQuery('improved')).match).toBe(false)
    expect(runtimeHelpers.queryMatch(s085, runtimeHelpers.parseQuery('n<=50')).match).toBe(false)
    expect(runtimeHelpers.queryMatch(s085, runtimeHelpers.parseQuery('trial:quarantined')).match).toBe(true)

    const jsonDisk = fs.readFileSync(path.join(DASHBOARD_DIR, app.meta.downloads.json), 'utf8')
    const parsedExport = JSON.parse(jsonDisk)
    const exportedS085 = parsedExport.studies.find((s: { id: string }) => s.id === 's085-phase-2-randomized-trial')
    expect('searchText' in exportedS085).toBe(false)
    expect(JSON.stringify(exportedS085)).not.toMatch(/oral brepocitinib improved|cdasi-a/i)
  })

  it('highlights multi-term queries including substrings of "mark" without corrupting <mark> tags', () => {
    runtimeHelpers.setQuery('psoriasis mark')
    const out1 = runtimeHelpers.highlight('Landmark Psoriasis Trial & Mark')
    expect(out1).toBe('Land<mark>mark</mark> <mark>Psoriasis</mark> Trial &amp; <mark>Mark</mark>')
    expect(out1).not.toContain('<<mark>')
    expect(out1).not.toContain('</<mark>')

    runtimeHelpers.setQuery('sle ar')
    const out2 = runtimeHelpers.highlight('SLE arthritis trial')
    expect(out2).toBe('<mark>SLE</mark> <mark>ar</mark>thritis trial')
    expect(out2).not.toContain('<m<mark>')
  })

  it('enforces nNumeric > 0 guard and new search prefixes (nct:, doi:, provenance:, trial:)', () => {
    const nrStudy = app.studies.find((s: { nNumeric: number }) => s.nNumeric === 0 && s.id !== 's085-phase-2-randomized-trial')
    expect(nrStudy).toBeDefined()
    expect(runtimeHelpers.queryMatch(nrStudy, runtimeHelpers.parseQuery('n<=50')).match).toBe(false)

    const determine = app.studies.find((s: { id: string }) => s.id === 's082-resolve-1')
    const dazukibart = app.studies.find((s: { id: string }) => s.id === 's087-phase-2-proof-of-concept')
    expect(runtimeHelpers.queryMatch(determine, runtimeHelpers.parseQuery('nct:NCT03813160')).match).toBe(true)
    expect(runtimeHelpers.queryMatch(dazukibart, runtimeHelpers.parseQuery('doi:10.1016/S0140-6736(24)02071-3')).match).toBe(true)
    expect(runtimeHelpers.queryMatch(dazukibart, runtimeHelpers.parseQuery('provenance:primary')).match).toBe(true)
  })

  it('rejects javascript:/data:/ftp: URLs in runtime linkButton() while allowing https?:// with rel="noopener noreferrer"', () => {
    expect(runtimeHelpers.linkButton('javascript:alert(1)', 'Evil')).toBe('')
    expect(runtimeHelpers.linkButton('data:text/html,<script>alert(1)</script>', 'Evil')).toBe('')
    expect(runtimeHelpers.linkButton('ftp://example.com/file', 'FTP')).toBe('')
    const valid = runtimeHelpers.linkButton('https://clinicaltrials.gov/study/NCT03813160', 'Registry')
    expect(valid).toContain('href="https://clinicaltrials.gov/study/NCT03813160"')
    expect(valid).toContain('rel="noopener noreferrer"')
  })

  it('surfaces the unreviewed-dataset disclaimer without fabricating clinicalFacultyReview and extracts arm.label doses', () => {
    expect(app.meta.clinicalFacultyReview).toBe('Not performed')
    expect(html).toContain('clinical faculty review not performed')
    expect(html).not.toContain('Verified evidence map')

    const selectPsa = app.studies.find((s: { id: string }) => s.id === 's040-select-psa-1-2')
    expect(selectPsa?.regimenDetails?.some((d: string) => d.includes('Upadacitinib 15 mg: Administered once daily.'))).toBe(true)
  })

  it('neutralizes CSV formula prefixes and rejects export path traversal', () => {
    expect(() => resolveSafeDashboardArtifactPath(DASHBOARD_DIR, '../escape.csv')).toThrow(/Unsafe/)
    expect(() => resolveSafeDashboardArtifactPath(DASHBOARD_DIR, 'nested/out.csv')).toThrow(/Unsafe/)

    const sampleApp = {
      evidenceColors: {},
      stateCounts: { 'Emerging / Active': 1 },
      domainSummaries: [{ domain: 'Dermatomyositis', count: 1, directSkin: 0, emerging: 1, negative: 0, states: { 'Emerging / Active': 1 } }],
      studies: [{
        id: 'test-1',
        domain: 'Dermatomyositis',
        condition: 'DM',
        intervention: 'DrugA',
        administration: '10 mg daily',
        trial: '=HYPERLINK("http://x")',
        design: 'RCT',
        evidenceState: 'Emerging / Active',
        searchText: 'druga',
      }],
    }
    const enhanced = applyEvidenceDetailCorrections(sampleApp, { records: {} })
    const artifacts = buildDownloadArtifacts(enhanced)
    expect(artifacts['rheum-derm-evidence-map-2026-08-12.csv']).toContain('"\'=HYPERLINK(""http://x"")"')

    const fixture = `<!doctype html><style>.x{}</style><script id="dashboard-data" type="application/json">${JSON.stringify(sampleApp)}</script><script>
const order = ['Landmark / Pivotal','Comparative / Randomized','Emerging / Active','Observational / Supportive','Negative / Neutral','Critical / Retracted'];
function card(s){return \`<div class="study-route">\${highlight(s.administration)}</div> \${highlight(s.trial)} \${escapeHtml(s.trial)} \${escapeHtml(s.administration)}\`;}
function openDetail(s){return \`<div class="metadata-key">Verification notes</div><div>\${escapeHtml(s.notes||'—')}</div>\`;}
</script>`
    const out = enhanceDashboardHtml(fixture, { records: {} })
    expect(out).toContain('displayTitle')
  })
})
