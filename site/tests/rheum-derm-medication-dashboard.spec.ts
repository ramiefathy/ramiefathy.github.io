import { expect, test } from '@playwright/test'
import { blockExternalRequests, watchRuntime } from './helpers/network.js'
import { setDeterministicUi } from './helpers/nav.js'

const APP_ROUTE = '/apps/rheum-derm-medication-dashboard/'

test.describe('Rheum–Derm Therapeutics Field Guide', () => {
  let externalRequests: string[]

  test.beforeEach(async ({ page }) => {
    externalRequests = []
    page.on('request', request => {
      const url = request.url()
      if (/^https?:\/\/(?!127\.0\.0\.1|localhost|\[::1\])/i.test(url)) {
        externalRequests.push(url)
      }
    })
    await setDeterministicUi(page, { width: 1440, height: 1000 })
    await blockExternalRequests(page)
  })

  test('publishes the 60-monograph denominator and opens a complete monograph', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.goto(APP_ROUTE, { waitUntil: 'networkidle' })

    await expect(page.getByRole('heading', { level: 1, name: 'Cutaneous lupus / SLE' })).toBeVisible()
    await expect(page.getByText('Educational—not patient-specific prescribing.')).toBeVisible()

    await page.getByRole('button', { name: 'Drug index' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Drug index' })).toBeVisible()
    await expect(page.locator('.count-card')).toContainText('60')
    await expect(page.locator('.drug-card')).toHaveCount(60)

    await page.locator('.drug-card').first().click()
    await expect(page.locator('.drawer').getByRole('heading', { level: 2 })).toHaveText('Prednisone / glucocorticoids')
    await expect(page.locator('.drawer').getByRole('heading', { level: 3, name: 'Representative adult dosing' })).toBeVisible()
    await expect(page.locator('.drawer').getByRole('heading', { level: 3, name: 'Avoid / contraindications' })).toBeVisible()

    runtime.assertClean()
    expect(externalRequests).toEqual([])
  })

  test('keeps navigation and the pipeline view usable at phone width', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(APP_ROUTE, { waitUntil: 'networkidle' })

    await page.getByLabel('Choose condition or view').selectOption('pipeline')
    await expect(page.getByRole('heading', { level: 1, name: 'Near-term pipeline' })).toBeVisible()
    await expect(page.locator('.pipeline-row')).toHaveCount(7)
    await expect(page.locator('.pipeline-list')).not.toContainText('Brepocitinib')
    const approval = page.getByRole('region', { name: 'U.S. approval update' })
    await expect(approval).toContainText('Brepocitinib (Lisraya) · FDA approved 2026-08-27')
    await approval.locator('summary').click()
    await expect(approval).toContainText('Archived assessment · 2026-08-12')
    await expect(approval.getByRole('link', { name: 'FDA announcement' })).toHaveAttribute('href', /^https:\/\/www\.fda\.gov\//)

    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      body: document.documentElement.scrollWidth
    }))
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport)

    runtime.assertClean()
    expect(externalRequests).toEqual([])
  })

  test('keeps the adult approval searchable and separates drug-specific interaction evidence', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.goto(APP_ROUTE, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Dermatomyositis / IIM' }).click()
    const approval = page.getByRole('region', { name: 'U.S. approval update' })
    await expect(approval).toContainText('Dermatomyositis in adults')
    await page.getByRole('button', { name: 'Drug index' }).click()
    await page.getByPlaceholder('Search by drug, class or note').fill('Lisraya')
    await expect(approval).toContainText('Brepocitinib')
    await page.getByRole('button', { name: 'Combination check' }).click()
    for (const [a, b] of [['anakinra', 'etanercept'], ['etanercept', 'anakinra']]) {
      await page.getByLabel('Therapy A').selectOption(a)
      await page.getByLabel('Therapy B').selectOption(b)
      await expect(page.locator('.pair-result')).toContainText('avoid · label not recommended')
      await expect(page.locator('.pair-source')).toContainText('Kineret')
    }
    runtime.assertClean()
    expect(externalRequests).toEqual([])
  })
})
