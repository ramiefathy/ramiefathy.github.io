import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script, runInNewContext } from 'node:vm'

const html = readFileSync(new URL('../src/data/rheum-derm-medication-dashboard/index.html', import.meta.url),'utf8')
const js = html.split('<script type="module">')[1].split('</script>')[0]
const data = js.slice(js.indexOf('let u={label:"EULAR'),js.indexOf('function L({kind:e})'))
const checker = js.slice(js.indexOf('S=function(e,t){if(e.id===')+2,js.indexOf('}(C[f],C[m]),k=e=>')+1)
function node(tag, props) { return { tag, ...props } }
const api = runInNewContext(data+'\nconst check='+checker+'; ({check,drugs:v,original:D,trackedPrograms,archivedApproval,approvalNotice,showNotice,pipelineView})',{o:{jsx:node,jsxs:node}})

test('the historical eight program records and the separate adult FDA decision render in their own scopes', () => {
  new Script(js)
  assert.equal(api.original.length,8)
  assert.equal(api.trackedPrograms.length,7)
  assert.ok(api.trackedPrograms.every(row=>row.drug!=='Brepocitinib'&&/^2026-\d\d-\d\d$/.test(row.date)&&row.source.startsWith('https://')))
  assert.equal(api.archivedApproval.lastVerifiedAt,'2026-08-12')
  const view = JSON.stringify(api.pipelineView())
  assert.match(view,/FDA approved 2026-08-27/)
  assert.match(view,/Dermatomyositis in adults/)
  assert.match(view,/Archived assessment · 2026-08-12/)
  assert.doesNotMatch(view,/None of these rows is an approved/)
  assert.ok(api.showNotice('lisraya') && api.showNotice('brepocitinib'))
  assert.ok(!api.showNotice('methotrexate'))
  assert.doesNotMatch(JSON.stringify(api.approvalNotice()),/investigational/i)
})

test('all 1,770 unordered pairs are symmetric, with an agent-specific source for all 15 TNF and IL-1 pairs', () => {
  let total=0, specific=0
  for (const a of api.drugs) for (const b of api.drugs) {
    if(a.id>=b.id)continue
    total++
    const result=api.check(a,b)
    assert.deepEqual(result,api.check(b,a),a.id+' and '+b.id)
    const il1=[a,b].find(drug=>drug.tags.includes('il-1'))
    if(!il1 || ![a,b].some(drug=>drug.tags.includes('tnf')))continue
    specific++
    assert.equal(result.status,'avoid')
    assert.equal(result.authority,'label_not_recommended')
    assert.match(result.sourceUrl,/^https:\/\/dailymed.nlm.nih.gov\//)
    const expected={anakinra:'Kineret',rilonacept:'Arcalyst',canakinumab:'Ilaris'}
    assert.ok(result.sourceLabel.startsWith(expected[il1.id]))
    if(il1.id==='anakinra')assert.match(result.detail,/etanercept increased serious infections/)
  }
  assert.equal(total,1770)
  assert.equal(specific,15)
})
