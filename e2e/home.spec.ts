import { test, expect } from '@playwright/test';

test('ko home shows hero', async ({ page }) => {
  await page.goto('/ko/');
  await expect(page.locator('h1')).toContainText(/레시피북|recipe book/i);
});

test('domain tiles link to /domain/ pages', async ({ page }) => {
  await page.goto('/ko/');
  const tile = page.locator('a[href="/ko/domain/business"]').first();
  await expect(tile).toBeVisible();
  await tile.click();
  await expect(page).toHaveURL(/\/ko\/domain\/business/);
  await expect(page.locator('h1')).toContainText('business');
});
