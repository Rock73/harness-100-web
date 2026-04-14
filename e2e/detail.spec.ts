import { test, expect } from '@playwright/test';

test('detail page shows tabs and copy button', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/ko/harness/46-product-manager');
  await expect(page.locator('h1')).toContainText('Product Manager');
  await expect(page.getByRole('tab', { name: /agents/i })).toBeVisible();

  // Copy command text is present on the page
  await expect(page.locator('code').filter({ hasText: /npx harness-100 add/ })).toBeVisible();

  // Button renders
  const copyBtn = page.getByRole('button', { name: /copy/i });
  await expect(copyBtn).toBeVisible();
});

test('language toggle switches to English version', async ({ page }) => {
  await page.goto('/ko/harness/46-product-manager');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/harness\/46-product-manager/);
});
