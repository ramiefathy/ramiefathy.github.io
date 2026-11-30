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

    // Verify zoom modal opens, traps/moves focus, and restores focus on close
    const zoomBtn = page.locator('[data-action="open-zoom"]')
    await zoomBtn.focus()
    await zoomBtn.click()
    await expect(page.locator('#zoomModal')).toHaveClass(/on/)
    await expect(page.locator('#zCloseBtn')).toBeFocused()
    await page.locator('#zCloseFab').click()
    await expect(page.locator('#zoomModal')).not.toHaveClass(/on/)
    await expect(zoomBtn).toBeFocused()

    runtime.assertClean()
  })

  test('supports keyboard Q&A activation, Notes Escape ARIA sync, and persistent MCQ answers locked post-reveal', async ({ page }) => {
    await blockExternalRequests(page)
    const runtime = watchRuntime(page)
    await page.goto('/apps/dermpath-kodachromes/', { waitUntil: 'networkidle' })

    // Jump to Case 005 (prp, slide index 31 -> qa at 32) and verify single CC BY 4.0 field
    await page.evaluate(() => (window as any).DECK_API.goTo(31, 0))
    await expect(page.locator('.caselbl')).toHaveText('Case 005')
    await expect(page.locator('[data-field]')).toHaveCount(0)

    // Advance to Case 005 Q&A (slide 32) and activate Q1 with Space (must NOT advance slide!)
    await page.locator('#nextBtn').click()
    await expect(page.locator('#pos')).toHaveText('33/529')
    const q1 = page.locator('.q.q-prompt').first()
    await q1.focus()
    await page.keyboard.press('Space')
    await expect(page.locator('#pos')).toHaveText('33/529')
    await expect(q1).toHaveAttribute('aria-expanded', 'true')

    // Notes toggle and Escape syncs aria-expanded="false"
    const nb = page.locator('#nb')
    await nb.click()
    await expect(nb).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#notes')).toHaveClass(/on/)
    await page.keyboard.press('Escape')
    await expect(nb).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#notes')).not.toHaveClass(/on/)

    // Jump to first MCQ question (slide 43) -> answer -> verify persistence and lock on mcq_a
    await page.evaluate(() => (window as any).DECK_API.goTo(43, 0))
    await page.locator('.mcq-opt[data-mcq-opt="1"]').click()
    await expect(page.locator('#pos')).toHaveText('45/529') // mcq_a slide
    await expect(page.locator('.mcq-opt[data-mcq-opt="1"]')).toHaveAttribute('aria-disabled', 'true')
    const scoreBefore = await page.evaluate(() => (window as any).DECK_API.mcqScore())
    await page.locator('.mcq-opt[data-mcq-opt="2"]').click({ force: true })
    const scoreAfter = await page.evaluate(() => (window as any).DECK_API.mcqScore())
    expect(scoreAfter).toEqual(scoreBefore)

    // Reload and verify MCQ choice persisted in localStorage
    await page.reload({ waitUntil: 'networkidle' })
    const persisted = await page.evaluate(() => (window as any).DECK_API.mcqScore())
    expect(persisted.answered).toBe(1)

    runtime.assertClean()
  })
})
