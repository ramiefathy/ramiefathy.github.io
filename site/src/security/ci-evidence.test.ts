import fs from 'node:fs'
import { expect, it } from 'vitest'

it('uploads the built console only after a successful build, even when later checks fail', () => {
  const workflow = fs.readFileSync('../.github/workflows/ci.yml', 'utf8').replace(/\r\n/g, '\n')
  const steps = workflow.split(/^      - name: /m)
  const step = (name: string) => steps.find(s => s.startsWith(name + '\n')) || ''
  const audit = step('Audit locked dependencies')
  const build = step('Build site')
  const upload = step('Upload built D&D console for audit')
  expect(audit).toContain('audit --audit-level=high --omit=dev')
  expect(audit + build).not.toContain('continue-on-error')
  expect(build).toContain('id: build_site')
  expect(upload).toContain("if: always() && steps.build_site.outcome == 'success'")
  expect(upload).toContain('path: site/dist/tools/dnd-l20-console-f2c7a9')
  expect(upload).toContain('if-no-files-found: error')
})
