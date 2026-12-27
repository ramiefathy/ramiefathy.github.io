import { test, expect } from '@playwright/test'
import { blockExternalRequests, watchRuntime } from './helpers/network.js'
import { setDeterministicUi } from './helpers/nav.js'

test('Stain research integrates its paper map into main as a named region', async ({ page }) => {
  await setDeterministicUi(page, { width: 1440, height: 900 })
  await blockExternalRequests(page)
  const runtime = watchRuntime(page)
  await page.goto('/v/stain/research/', { waitUntil: 'networkidle' })
  const name = 'Map of papers and co-authors'
  const dial = page.getByRole('main').getByRole('region', { name, exact: true })
  await expect(dial).toHaveCount(1)
  await expect(page.getByRole('complementary', { name })).toHaveCount(0)
  for (const label of ['List', 'Topics', 'Co-authors', 'Map']) {
    const toggle = dial.getByRole('button', { name: label, exact: true })
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  }
  const ring = dial.locator('g.node[role=button]')
  await ring.first().press('ArrowRight')
  await expect(ring.nth(1)).toBeFocused()
  runtime.assertClean()
})
