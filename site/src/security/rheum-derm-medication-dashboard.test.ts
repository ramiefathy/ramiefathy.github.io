import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { describe, expect, it } from 'vitest'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dashboardPath = resolve(
  __dirname,
  '../data/rheum-derm-medication-dashboard/index.html'
)
const catalogPath = resolve(__dirname, '../data/apps.json')

describe('Rheum–Derm Therapeutics Field Guide publication contract', () => {
  const html = readFileSync(dashboardPath, 'utf8')
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as Array<{
    slug: string
    href: string
    preview?: string
    status: string
    listed?: boolean
  }>

  it('publishes the audited teaching artifact with its evidence boundary', () => {
    expect(html).toContain('<title>Rheum–Derm Therapeutics Field Guide</title>')
    expect(html).toContain('Conditions')
    expect(html).toContain('Drug index')
    expect(html).toContain('linked sources and regulatory-status boundaries remain visible')
    expect(html).toContain('Not clinical decision support or a complete interaction engine.')
    expect(html).toContain('Representative regimens only; current labels and primary sources control.')
    expect(html).toContain('role=toolbar aria-label="Page tools"')
    expect(html).toContain('("main",{id:"main-content",children:')
  })

  it('is cataloged at its canonical public route', () => {
    const entry = catalog.find(item => item.slug === 'rheum-derm-medication-dashboard')
    expect(entry).toMatchObject({
      href: '/apps/rheum-derm-medication-dashboard/',
      preview: '/apps/rheum-derm-medication-dashboard/',
      status: 'active'
    })
    expect(entry?.listed).not.toBe(false)
  })

  it('remains self-contained and avoids prohibited presentation dependencies', () => {
    expect(html).not.toMatch(/<(?:script|img|iframe|audio|video|source|embed)[^>]+src=["'](?:https?:)?\/\//i)
    expect(html).not.toMatch(/<(?:link)[^>]+href=["'](?:https?:)?\/\//i)
    expect(html).not.toMatch(/<(?:object)[^>]+data=["'](?:https?:)?\/\//i)
    expect(html).not.toMatch(/@import\s+(?:url\()?\s*["']?(?:https?:)?\/\//i)
    expect(html).not.toMatch(/url\(\s*["']?(?:https?:)?\/\//i)
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i)
    expect(html).not.toContain('backdrop-filter')
  })
})

type CombinerResult = {
  status: 'avoid' | 'caution' | 'compatible' | 'unknown'
  title: string
  detail: string
  authority: string
}

function loadFieldGuideModel(html: string) {
  const scriptMatch = html.match(/<script type="module">([\s\S]*?)<\/script>/)
  if (!scriptMatch) throw new Error('Missing module script')
  const script = scriptMatch[1]
  new vm.Script(script)

  const dataStart = script.indexOf('let u={label:')
  const aEnd = script.indexOf(',P="Investigational', dataStart)
  const sStart = script.indexOf('S=function(e,t){', aEnd)
  const sEnd = script.indexOf('(C[f],C[m])', sStart)
  if (dataStart < 0 || aEnd < 0 || sStart < 0 || sEnd < 0) {
    throw new Error('Failed to locate Field Guide datasets or combiner function')
  }
  const dataCode = script.slice(dataStart, aEnd).replace(/^let /, 'var ')
  const sCode = script.slice(sStart, sEnd)
  return vm.runInNewContext(`(() => { ${dataCode}; var ${sCode}; return { v, x, C, S }; })()`, {}) as {
    v: Array<{
      id: string
      name: string
      className: string
      routes: string
      dosing: string
      monitoring: string
      avoid: string
      cautions: string
      notes: string
      regulatoryStatus: string
      source: string
      sourceUrl: string
      sources: Array<{ label: string; url: string }>
      tags: string[]
    }>
    x: Array<{ id: string; options: Array<{ drug: string }> }>
    C: Record<string, {
      id: string
      name: string
      className: string
      routes: string
      dosing: string
      monitoring: string
      avoid: string
      cautions: string
      notes: string
      regulatoryStatus: string
      source: string
      sourceUrl: string
      sources: Array<{ label: string; url: string }>
      tags: string[]
    }>
    S: (a: { id: string; tags: string[] }, b: { id: string; tags: string[] }) => CombinerResult
  }
}

describe('Rheum–Derm Therapeutics Field Guide clinical rules and accessibility regressions', () => {
  const html = readFileSync(dashboardPath, 'utf8')
  const model = loadFieldGuideModel(html)

  it('maps every condition treatment option (including complete VEXAS azacitidine monograph) and keeps footer unreviewed', () => {
    expect(model.v.length).toBe(61)
    const aza = model.C.azacitidine
    expect(aza).toBeDefined()
    for (const key of ['id', 'name', 'className', 'routes', 'dosing', 'monitoring', 'avoid', 'cautions', 'notes', 'regulatoryStatus', 'source', 'sourceUrl'] as const) {
      expect(typeof aza[key]).toBe('string')
      expect(aza[key].trim().length).toBeGreaterThan(5)
    }
    expect(aza.sources.length).toBeGreaterThanOrEqual(2)
    for (const src of aza.sources) {
      expect(src.url).toMatch(/^https:\/\//)
    }
    for (const condition of model.x) {
      for (const option of condition.options) {
        expect(model.C[option.drug], `Unmapped drug ${option.drug} in ${condition.id}`).toBeDefined()
      }
    }
    expect(html).not.toContain('89-unit denominator')
    expect(html).not.toContain('All 61 medication monographs and 14 condition maps were reviewed, corrected, and locally validated')
    expect(html).toContain('have not undergone clinical faculty review')
  })

  it('is symmetric across all 1,830 drug pairs in S(a, b)', () => {
    for (let i = 0; i < model.v.length; i++) {
      for (let j = i + 1; j < model.v.length; j++) {
        const ab = model.S(model.v[i], model.v[j])
        const ba = model.S(model.v[j], model.v[i])
        expect(ab.status, `Asymmetric status for ${model.v[i].id} + ${model.v[j].id}`).toBe(ba.status)
        expect(ab.title, `Asymmetric title for ${model.v[i].id} + ${model.v[j].id}`).toBe(ba.title)
      }
    }
  })

  it('enforces monograph avoid warnings for JAK/TYK2 + AZA/CsA/MMF, accurate label provenance, and azacitidine parity (RDTG-01)', () => {
    const avoidPairs: Array<[string, string]> = [
      ['tofacitinib', 'aza'],
      ['tofacitinib', 'cyclosporine'],
      ['tofacitinib', 'mmf'],
      ['baricitinib', 'aza'],
      ['baricitinib', 'cyclosporine'],
      ['baricitinib', 'mmf'],
      ['upadacitinib', 'mmf'],
      ['deucravacitinib', 'aza'],
      ['deucravacitinib', 'cyclosporine'],
      ['deucravacitinib', 'mmf'],
      ['ruxolitinib-oral', 'aza'],
      ['ruxolitinib-oral', 'cyclosporine'],
      ['ruxolitinib-oral', 'mmf'],
      ['cyclophosphamide', 'cyclosporine'],
      ['cyclophosphamide', 'tofacitinib'],
      ['cyclophosphamide', 'baricitinib'],
      ['cyclophosphamide', 'deucravacitinib'],
      ['cyclophosphamide', 'ruxolitinib-oral'],
      ['cyclophosphamide', 'azacitidine'],
      ['azacitidine', 'mtx'],
      ['azacitidine', 'aza'],
      ['azacitidine', 'mmf'],
      ['azacitidine', 'tofacitinib'],
      ['azacitidine', 'thalidomide'],
      ['azacitidine', 'lenalidomide'],
    ]
    for (const [a, b] of avoidPairs) {
      expect(model.S(model.C[a], model.C[b]).status, `${a} + ${b}`).toBe('avoid')
      expect(model.S(model.C[b], model.C[a]).status, `${b} + ${a}`).toBe('avoid')
    }
    const ruxAza = model.S(model.C['ruxolitinib-oral'], model.C.aza)
    expect(ruxAza.authority).toBe('conservative_policy')
    expect(ruxAza.sourceUrl).toBeUndefined()
    for (const jak of ['tofacitinib', 'baricitinib', 'upadacitinib', 'deucravacitinib', 'ruxolitinib-oral']) {
      for (const partner of ['mmf', 'azacitidine']) {
        const res = model.S(model.C[jak], model.C[partner])
        expect(res.status, `${jak} + ${partner}`).toBe('avoid')
        expect(res.authority, `${jak} + ${partner} authority`).toBe('conservative_policy')
        expect(res.sourceUrl, `${jak} + ${partner} must not cite unsupported label URL`).toBeUndefined()
      }
    }
    const barAza = model.S(model.C.baricitinib, model.C.aza)
    expect(barAza.authority).toBe('conservative_policy')
    expect(barAza.sourceUrl).toBeUndefined()
    expect(model.S(model.C.tofacitinib, model.C.aza).authority).toBe('label_not_recommended')
    expect(model.S(model.C.baricitinib, model.C.cyclosporine).authority).toBe('label_not_recommended')
    expect(model.S(model.C.tofacitinib, model.C.mtx).status).toBe('caution')
    expect(model.S(model.C.azacitidine, model.C.prednisone).status).toBe('caution')
    expect(model.S(model.C.azacitidine, model.C.tocilizumab).status).toBe('caution')
  })

  it('guards icotrokinra and apremilast combinations against falling through to unknown (RDTG-02)', () => {
    for (const partner of ['guselkumab', 'risankizumab', 'tildrakizumab', 'ustekinumab', 'adalimumab', 'tofacitinib', 'deucravacitinib']) {
      expect(model.S(model.C.icotrokinra, model.C[partner]).status, `icotrokinra + ${partner}`).toBe('avoid')
    }
    for (const partner of ['mtx', 'cyclosporine', 'apremilast']) {
      expect(model.S(model.C.icotrokinra, model.C[partner]).status, `icotrokinra + ${partner}`).toBe('caution')
    }
    expect(model.S(model.C.apremilast, model.C.mtx).status).toBe('caution')
    expect(model.S(model.C.apremilast, model.C.adalimumab).status).toBe('caution')
  })

  it('distinguishes prohibited dual ERAs, labeled ambrisentan+tadalafil, and bosentan CYP3A4 PK caution (RDTG-03)', () => {
    for (const [a, b] of [
      ['bosentan', 'ambrisentan'],
      ['bosentan', 'macitentan'],
      ['ambrisentan', 'macitentan'],
      ['sildenafil', 'tadalafil-vascular'],
    ]) {
      expect(model.S(model.C[a], model.C[b]).status, `${a} + ${b}`).toBe('avoid')
      expect(model.S(model.C[b], model.C[a]).status, `${b} + ${a}`).toBe('avoid')
    }
    expect(model.S(model.C.ambrisentan, model.C['tadalafil-vascular']).status).toBe('compatible')
    const bosSil = model.S(model.C.bosentan, model.C.sildenafil)
    const bosTad = model.S(model.C.bosentan, model.C['tadalafil-vascular'])
    expect(bosSil.status).toBe('caution')
    expect(bosSil.detail).toContain('CYP3A4')
    expect(bosSil.detail).toContain('~50%')
    expect(bosTad.status).toBe('caution')
    expect(bosTad.detail).toContain('CYP3A4')
    expect(model.S(model.C.nifedipine, model.C.sildenafil).status).toBe('caution')
  })

  it('keeps mobile disclaimers visible, fixes select font stack, enforces >=11px labels, and wires drawer keyboard handling (RDTG-06..08)', () => {
    const css = html.split('\n')[0]
    expect(css).not.toContain('Libre Franklin')
    expect(css).not.toContain('.clinical-banner span{display:none}')
    expect(css).not.toMatch(/font(?:-size)?:\s*(?:500\s+)?(?:8|9|10)px\b/)
    expect(html).toContain('aria-labelledby":"monograph-drawer-title"')
    expect(html).toContain('"Escape"===ev.key')
    expect(html).toContain('"Tab"===ev.key')
  })
})
