import { test, expect } from '@playwright/test';
test('finds tools by task and restores the catalog by keyboard', async ({page}) => {
  await page.goto('/apps/');
  const search = page.getByRole('searchbox', {name:'Search applications'});
  const visible = page.locator('#apps-grid a:visible');
  const total = await visible.count();
  for (const [task, title] of [['SCORTEN','SkinScores'],['PASI','SkinScores'],['merge PDFs','PDF Utility'],['CTCL','Mind Maps']]) {
    await search.fill(task);
    await expect(visible.filter({hasText:title})).toHaveCount(1);
  }
  const clinical = page.locator('[data-filter="clinical"]');
  await clinical.click();
  await expect(clinical).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#apps-count')).toContainText('No matching');
  await page.locator('#apps-clear').press('Enter');
  await expect(search).toBeFocused();
  await expect(visible).toHaveCount(total);
  await clinical.click();
  await expect(visible.filter({hasText:'Diloti'})).toHaveCount(0);
  await page.locator('[data-filter="games"]').click();
  await expect(visible).toContainText('Diloti');
});
