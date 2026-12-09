import { test, expect } from '@playwright/test'
import { blockExternalRequests, watchRuntime } from './helpers/network.js'

test.describe('Dermpath Kodachromes Board Review app', () => {
  test('should expose the app from the portfolio apps gallery', async ({ page }) => {
    await blockExternalRequests(page)
    const runtime = watchRuntime(page)
    await page.goto('/apps')
    await page.waitForLoadState('networkidle')

    const link = page.locator('a[href="/apps/dermpath-kodachromes/"]')
    await expect(link).toHaveCount(1)
    await expect(link).toContainText('Dermpath Kodachromes')
    runtime.assertClean()
  })

  test('should serve the annotation-free deck at /apps/dermpath-kodachromes/ and redirect /apps/dermpath-board-review/', async ({ page }) => {
    await blockExternalRequests(page)
    const runtime = watchRuntime(page)
    const workerRequests: string[] = []
    page.on('request', (req) => {
      if (/dermpath-edits|workers\.dev/i.test(req.url())) workerRequests.push(req.url())
    })

    // Seed poisoned localStorage ROI edits to verify NO_ANNOTATIONS ignores them
    await page.addInitScript(() => {
      localStorage.setItem('dermpath-roi-edits-v1', JSON.stringify({
        'app-plate-001': [{ n: 1, style: 'box', box: [10, 10, 100, 100], label: 'Poisoned' }],
        'cmp-psoriasis': [{ n: 1, style: 'box', box: [10, 10, 100, 100], label: 'PoisonedCmp' }],
      }))
    })

    const redirectResp = await page.goto('/apps/dermpath-board-review/')
    expect(redirectResp?.status()).toBe(200)
    await expect(page).toHaveURL(/\/apps\/dermpath-kodachromes\/$/)

    await page.waitForLoadState('networkidle')
    await expect(page).toHaveTitle(/Dermpath Kodachromes/)
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
    await expect(page.locator('#pos')).toHaveText('1/529')
    expect(workerRequests).toEqual([])

    // Advance to Case 001 blind histology slide
    await page.locator('#nextBtn').click()
    await expect(page.locator('#pos')).toHaveText('2/529')
    await expect(page.locator('.caselbl')).toHaveText('Case 001')

    const imgLoaded = await page.locator('.imgframe img').evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)
    expect(imgLoaded).toBe(true)

    // Verify zero annotation boxes, ROI toggles, or labeled slides
    await expect(page.locator('svg.roisvg')).toHaveCount(0)
    await expect(page.locator('[data-action="toggle-regions"]')).toHaveCount(0)
    await expect(page.locator('[data-action="toggle-labels"]')).toHaveCount(0)
    await expect(page.locator('[data-action="toggle-edit-rois"]')).toHaveCount(0)

    // Verify zoom modal opens, traps Tab including #zCloseFab, and restores focus on close
    const zoomBtn = page.locator('[data-action="open-zoom"]')
    await zoomBtn.focus()
    await zoomBtn.click()
    await expect(page.locator('#zoomModal')).toHaveClass(/on/)
    await expect(page.locator('#zCloseBtn')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#zCloseFab')).toBeFocused()
    await page.locator('#zCloseFab').click()
    await expect(page.locator('#zoomModal')).not.toHaveClass(/on/)
    await expect(zoomBtn).toBeFocused()

    runtime.assertClean()
  })

  test('supports double-Space Q&A focus preservation, ROI poison immunity across Q&A/MCQ, Notes Escape ARIA, locked MCQ score, JSON import recovery, and image retry', async ({ page }) => {
    await blockExternalRequests(page)
    const runtime = watchRuntime(page)
    await page.addInitScript(() => {
      localStorage.setItem('dermpath-roi-edits-v1', JSON.stringify({
        'prior-005': [{ n: 1, style: 'box', box: [10, 10, 100, 100], label: 'PoisonCmp' }],
        'cmp-psoriasis': [{ n: 1, style: 'box', box: [10, 10, 100, 100], label: 'PoisonCmp2' }],
        'mcq-sec03-02': [{ n: 1, style: 'box', box: [10, 10, 100, 100], label: 'PoisonMcq' }],
      }))
    })
    await page.goto('/apps/dermpath-kodachromes/', { waitUntil: 'networkidle' })

    // Jump to Case 005 (prp, slide index 31 -> qa at 32) and verify single CC BY 4.0 field
    await page.evaluate(() => (window as any).DECK_API.goTo(31, 0))
    await expect(page.locator('.caselbl')).toHaveText('Case 005')
    await expect(page.locator('[data-field]')).toHaveCount(0)

    // Advance to Case 005 Q&A (slide 32) and press Space TWICE on Q1 (focus preserved; slide stays put!)
    await page.locator('#nextBtn').click()
    await expect(page.locator('#pos')).toHaveText('33/529')
    const q1 = page.locator('.q.q-prompt').first()
    await q1.focus()
    await page.keyboard.press('Space')
    await expect(page.locator('#pos')).toHaveText('33/529')
    await expect(page.locator('.q.q-prompt[data-qidx="0"]')).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.q.q-prompt[data-qidx="0"]')).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.locator('#pos')).toHaveText('33/529')
    await expect(page.locator('.q.q-prompt[data-qidx="0"]')).toHaveAttribute('aria-expanded', 'false')

    // Regression check: clicking a button (restoring focus onto it) still lets ArrowRight/ArrowLeft navigate steps
    await q1.click()
    await expect.poll(() => page.evaluate(() => (window as any).DECK_API.state().step)).toBe(1)
    await expect(page.locator('.q.q-prompt[data-qidx="0"]')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => page.evaluate(() => (window as any).DECK_API.state().step)).toBe(2)
    await expect(page.locator('#pos')).toHaveText('33/529')
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => page.evaluate(() => (window as any).DECK_API.state().step)).toBe(1)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => page.evaluate(() => (window as any).DECK_API.state().step)).toBe(0)

    // Advance through Q4 comparison cards and verify zero ROI overlays despite poisoned storage
    for (let k = 0; k < 4; k++) await page.locator('#nextBtn').click()
    await expect(page.locator('.cmpcard')).toHaveCount(2)
    await expect(page.locator('svg.roisvg')).toHaveCount(0)

    // Notes toggle and Escape syncs aria-expanded="false"
    const nb = page.locator('#nb')
    await nb.click()
    await expect(nb).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#notes')).toHaveClass(/on/)
    await page.keyboard.press('Escape')
    await expect(nb).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#notes')).not.toHaveClass(/on/)

    // Jump to first MCQ question (slide 43) -> verify zero ROI overlays -> answer -> locked on mcq_a AND back on mcq_q
    await page.evaluate(() => (window as any).DECK_API.goTo(43, 0))
    await expect(page.locator('svg.roisvg')).toHaveCount(0)
    await page.locator('.mcq-opt[data-mcq-opt="1"]').click()
    await expect(page.locator('#pos')).toHaveText('45/529') // mcq_a slide
    await expect(page.locator('svg.roisvg')).toHaveCount(0)
    await expect(page.locator('.mcq-opt[data-mcq-opt="1"]')).toHaveAttribute('aria-disabled', 'true')
    const scoreBefore = await page.evaluate(() => (window as any).DECK_API.mcqScore())
    await page.locator('.mcq-opt[data-mcq-opt="2"]').click({ force: true })
    expect(await page.evaluate(() => (window as any).DECK_API.mcqScore())).toEqual(scoreBefore)

    // Navigating back to mcq_q also keeps MCQ locked
    await page.locator('#prevBtn').click()
    await expect(page.locator('#pos')).toHaveText('44/529')
    await expect(page.locator('.mcq-opt[data-mcq-opt="2"]')).toHaveAttribute('aria-disabled', 'true')
    await page.locator('.mcq-opt[data-mcq-opt="2"]').click({ force: true })
    expect(await page.evaluate(() => (window as any).DECK_API.mcqScore())).toEqual(scoreBefore)

    // Reload and verify MCQ choice persisted in localStorage
    await page.reload({ waitUntil: 'networkidle' })
    const persisted = await page.evaluate(() => (window as any).DECK_API.mcqScore())
    expect(persisted.answered).toBe(1)

    // Menu JSON import error handling + valid re-import
    await page.locator('#sb').click()
    await page.locator('#impFile').setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from('{bad') })
    await expect(page.locator('#mstatus')).toBeVisible()
    await expect(page.locator('#mstatus')).toContainText('Import failed')
    await page.locator('#impFile').setInputFiles({
      name: 'progress.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ version: 4, progress: { prp: { rating: 'know', bookmarked: true } }, mcq: {} })),
    })
    await expect(page.locator('#mstatus')).toContainText('Imported 1 case ratings')
    await page.keyboard.press('Escape')

    runtime.assertClean()

    // Image error fallback + Retry recovery (isolated from strict console error watch)
    let failImg = true
    await page.route('**/assets/app-plate-001.jpg*', (route) => {
      if (failImg) {
        failImg = false
        return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Missing' })
      }
      return route.continue()
    })
    await page.evaluate(() => (window as any).DECK_API.goTo(1, 0))
    const fallback = page.locator('.img-fallback')
    await expect(fallback).toBeVisible()
    await fallback.getByRole('button', { name: /retry image/i }).click()
    await expect(fallback).toHaveCount(0)
  })
})
