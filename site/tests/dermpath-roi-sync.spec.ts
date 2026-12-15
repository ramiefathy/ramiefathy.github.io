import { test, expect } from '@playwright/test'
import { blockExternalRequests } from './helpers/network.js'

test('ROI edits and resets survive offline reload and require review of competing cloud changes', async ({ page }) => {
  // Both annotation hosts stay blocked even if the test double stops working.
  await blockExternalRequests(page)
  await page.addInitScript(() => {
    const fake = 'mock-annotation-service'
    const field = (label: string) => [{ n: 1, box: [10, 20, 100, 130], label }]
    if (!localStorage.getItem(fake)) {
      localStorage.setItem(fake, JSON.stringify({
        'app-plate-001': field('Cloud one'), 'app-plate-002': field('Cloud two')
      }))
    }
    window.fetch = async (_url, options) => {
      if (localStorage.getItem('mock-offline')) throw new Error('Synthetic offline')
      if (options?.method === 'PUT') {
        const payload = JSON.parse(String(options.body))
        localStorage.setItem(fake, JSON.stringify(payload.edits))
        localStorage.setItem('mock-write', JSON.stringify(payload))
      }
      return Response.json({ ok: true, edits: JSON.parse(localStorage.getItem(fake)!) })
    }
  })
  const openEditor = async (slide: number) => {
    await page.evaluate(index => (window as any).DECK_API.goTo(index), slide)
    await page.locator('[data-action="toggle-edit-rois"]').click()
  }
  const status = page.locator('[data-cloud-sync-pill]')
  const label = page.locator('[data-roi-input="label"]')
  await page.goto('/apps/dermpath-roi-editor/')
  await openEditor(3)
  await expect(status).toContainText('Cloud Saved')
  await expect(label).toHaveValue('Cloud one')
  await page.evaluate(() => localStorage.setItem('mock-offline', 'true'))
  await label.fill('Local one')
  await openEditor(15)
  await page.locator('[data-roi-action="reset-image"]').click()
  await expect(status).toContainText('2 pending')
  await page.reload()
  await openEditor(3)
  await expect(label).toHaveValue('Local one')
  await expect(status).toContainText('2 pending')
  await page.evaluate(() => {
    const cloud = JSON.parse(localStorage.getItem('mock-annotation-service')!)
    cloud['app-plate-001'][0].label = 'Remote edit'
    localStorage.setItem('mock-annotation-service', JSON.stringify(cloud))
    localStorage.removeItem('mock-offline')
    window.dispatchEvent(new Event('online'))
  })
  await expect(status).toContainText('Review conflicts')
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('mock-write') || '{}').deletedKeys))
    .toEqual(['app-plate-002'])
  await page.getByRole('button', { name: 'Review changes' }).click()
  await expect(page.locator('#roiRemote')).toContainText('Remote edit')
  await expect(page.locator('#roiLocal')).toContainText('Local one')
  await page.getByRole('button', { name: 'Keep my edits' }).click()
  await expect(status).toContainText('Cloud Saved')
  const cloud = await page.evaluate(() => JSON.parse(localStorage.getItem('mock-annotation-service')!))
  expect(cloud['app-plate-001'][0].label).toBe('Local one')
  expect(cloud['app-plate-002']).toBeUndefined()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('dermpath-roi-sync-v2')!).pending)).toEqual({})
})
