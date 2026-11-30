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

  test('publishes the 61-monograph denominator and opens a complete monograph', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.goto(APP_ROUTE, { waitUntil: 'networkidle' })

    await expect(page.getByRole('heading', { level: 1, name: 'Cutaneous lupus / SLE' })).toBeVisible()
    await expect(page.getByText('Educational—not patient-specific prescribing.')).toBeVisible()

    await page.getByRole('button', { name: 'Drug index' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Drug index' })).toBeVisible()
    await expect(page.locator('.count-card')).toContainText('61')
    await expect(page.locator('.drug-card')).toHaveCount(61)

    const firstCard = page.locator('.drug-card').first()
    await firstCard.click()
    await expect(page.locator('.drawer').getByRole('heading', { level: 2 })).toHaveText('Prednisone / glucocorticoids')
    await expect(page.locator('.drawer').getByRole('heading', { level: 3, name: 'Representative adult dosing' })).toBeVisible()
    await expect(page.locator('.drawer').getByRole('heading', { level: 3, name: 'Avoid / contraindications' })).toBeVisible()

    // Focus moves into the drawer, Shift+Tab wraps within the drawer, and Escape restores focus
    await expect(page.locator('.drawer .icon-button.close')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    const focusedInsideDrawer = await page.evaluate(() => Boolean(document.activeElement?.closest('.drawer')))
    expect(focusedInsideDrawer).toBe(true)

    await page.keyboard.press('Escape')
    await expect(page.locator('.drawer')).toHaveCount(0)
    await expect(firstCard).toBeFocused()

    // VEXAS azacitidine row is mapped and opens the Azacitidine monograph
    await page.getByRole('button', { name: 'VEXAS / adult autoinflammation' }).click()
    const azaButton = page.locator('.drug-link', { hasText: 'Azacitidine' })
    await expect(azaButton).toBeEnabled()
    await azaButton.click()
    await expect(page.locator('.drawer').getByRole('heading', { level: 2 })).toHaveText('Azacitidine')
    await page.keyboard.press('Escape')

    // Combination check enforces RDTG-01..03 rules
    await page.getByRole('button', { name: 'Combination check' }).click()
    const selects = page.locator('.select-pair select')
    await selects.nth(0).selectOption('tofacitinib')
    await selects.nth(1).selectOption('aza')
    await expect(page.locator('.pair-result')).toHaveClass(/result-avoid/)

    await selects.nth(0).selectOption('icotrokinra')
    await selects.nth(1).selectOption('guselkumab')
    await expect(page.locator('.pair-result')).toHaveClass(/result-avoid/)

    await selects.nth(0).selectOption('ambrisentan')
    await selects.nth(1).selectOption('tadalafil-vascular')
    await expect(page.locator('.pair-result')).toHaveClass(/result-compatible/)

    runtime.assertClean()
    expect(externalRequests).toEqual([])
  })

  test('keeps navigation, disclaimers, and the pipeline view usable at phone width', async ({ page }) => {
    const runtime = watchRuntime(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(APP_ROUTE, { waitUntil: 'networkidle' })

    await expect(page.locator('.clinical-banner')).toContainText('Representative regimens only; current labels and primary sources control.')
    await expect(page.locator('.asof')).toBeVisible()

    await page.getByLabel('Choose condition or view').selectOption('pipeline')
    await expect(page.getByRole('heading', { level: 1, name: 'Near-term pipeline' })).toBeVisible()
    await expect(page.getByText('None of these rows is an approved treatment for the listed indication')).toBeVisible()

    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      body: document.documentElement.scrollWidth
    }))
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport)

    runtime.assertClean()
    expect(externalRequests).toEqual([])
  })
})
