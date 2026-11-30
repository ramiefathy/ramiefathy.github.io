import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import {
  applyEvidenceDetailCorrections,
  buildDownloadArtifacts,
  enhanceDashboardHtml,
  validateEvidenceDetailRelease,
} from '../../scripts/rheum-derm-evidence-details.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_ROOT = path.resolve(__dirname, '../..')
const DASHBOARD_DIR = path.join(SITE_ROOT, 'public', 'apps', 'rheum-derm-clinical-trials')
const INDEX_PATH = path.join(DASHBOARD_DIR, 'index.html')

describe('Rheum–Derm Clinical Trials Evidence Dashboard remediation contract', () => {
  const html = fs.readFileSync(INDEX_PATH, 'utf8')
  const dataMatch = html.match(/<script id="dashboard-data" type="application\/json">([\s\S]*?)<\/script>/)
  const app = dataMatch ? JSON.parse(dataMatch[1]) : null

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
    const lastScriptStart = html.lastIndexOf('<script>')
    const lastScriptEnd = html.lastIndexOf('</script>')
    expect(lastScriptStart).toBeGreaterThan(-1)
    const runtimeScript = html.slice(lastScriptStart + 8, lastScriptEnd)
    expect(() => new vm.Script(runtimeScript)).not.toThrow()
  })

  it('includes Source mismatch / Quarantined in domainSummaries, donut, domain cards, and sidebar filters', () => {
    const dm = app.domainSummaries.find((d: { domain: string }) => d.domain === 'Dermatomyositis')
    expect(dm?.states['Observational / Supportive']).toBe(4)
    expect(dm?.states['Source mismatch / Quarantined']).toBe(1)

    const stateOrderMatchCount = html.split("'Source mismatch / Quarantined'").length - 1
    expect(stateOrderMatchCount).toBeGreaterThanOrEqual(3)
  })

  it('ships valid non-empty files for all 4 Methods & audit downloadable source artifacts', () => {
    const downloads = app.meta?.downloads || {}
    const expectedKeys = ['csv', 'tsv', 'json', 'guide']
    for (const key of expectedKeys) {
      const filename = downloads[key]
      expect(typeof filename).toBe('string')
      const fullPath = path.join(DASHBOARD_DIR, filename)
      expect(fs.existsSync(fullPath), `Missing download artifact: ${filename}`).toBe(true)
      expect(fs.statSync(fullPath).size).toBeGreaterThan(100)
    }
  })

  it('highlights multi-term queries including substrings of "mark" without corrupting <mark> tags', () => {
    const lastScriptStart = html.lastIndexOf('<script>')
    const lastScriptEnd = html.lastIndexOf('</script>')
    const runtimeScript = html.slice(lastScriptStart + 8, lastScriptEnd)

    const lines = runtimeScript.split('\n')
    const highlightLine = lines.find(l => l.startsWith('function highlight(text)'))
    const escapeLine = lines.find(l => l.startsWith('const escapeHtml ='))
    const normLine = lines.find(l => l.startsWith('const normalize ='))
    const tokStart = runtimeScript.indexOf('function tokenizeQuery(query)')
    const tokEnd = runtimeScript.indexOf('function fieldValue(study, field)')
    expect(highlightLine && escapeLine && normLine && tokStart > -1 && tokEnd > tokStart).toBeTruthy()

    const runner = vm.runInNewContext(
      `(() => {
        const state = { query: '' };
        ${escapeLine!}
        ${normLine!}
        ${runtimeScript.slice(tokStart, tokEnd)}
        ${highlightLine!}
        return { highlight, setQuery: q => { state.query = q; } };
      })()`,
      {}
    )

    runner.setQuery('psoriasis mark')
    const out1 = runner.highlight('Landmark Psoriasis Trial & Mark')
    expect(out1).toBe('Land<mark>mark</mark> <mark>Psoriasis</mark> Trial &amp; <mark>Mark</mark>')
    expect(out1).not.toContain('<<mark>')
    expect(out1).not.toContain('</<mark>')

    runner.setQuery('sle ar')
    const out2 = runner.highlight('SLE arthritis trial')
    expect(out2).toBe('<mark>SLE</mark> <mark>ar</mark>thritis trial')
    expect(out2).not.toContain('<m<mark>')
  })

  it('surfaces the unreviewed-dataset disclaimer without fabricating clinicalFacultyReview and extracts arm.label doses', () => {
    expect(app.meta.clinicalFacultyReview).toBe('Not performed')
    expect(html).toContain('clinical faculty review not performed')
    expect(html).not.toContain('Verified evidence map')

    const selectPsa = app.studies.find((s: { id: string }) => s.id === 's040-select-psa-1-2')
    expect(selectPsa?.regimenDetails?.some((d: string) => d.includes('Upadacitinib 15 mg: Administered once daily.'))).toBe(true)
  })

  it('escapes JSON < characters, enforces https?:// + noopener noreferrer in linkButton(), and neutralizes CSV formula prefixes', () => {
    expect(html).toContain("u.protocol!=='http:'&&u.protocol!=='https:'")
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain("const safe=/^[=+\\-@\\t\\r]/.test(s)?\"'\"+s:s")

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
