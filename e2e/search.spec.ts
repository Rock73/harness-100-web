import { test, expect } from '@playwright/test';

test('Pagefind search returns results', async ({ page }) => {
  await page.goto('/ko/');
  await page.locator('input[type="search"]').fill('product');
  await page.waitForTimeout(1500);
  // Search dropdown appears
  const dropdown = page.locator('div.absolute').filter({ hasText: /product/i });
  await expect(dropdown.first()).toBeVisible({ timeout: 5000 });
});
