import { test, expect } from '@playwright/test';

// Parent transparency: the dashboard shows what Bobby (assistant) knows about each child.
test('parent dashboard shows assistant knowledge card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await page.locator('input[type="email"]').fill('parent@bobby.local');
  await page.locator('input[type="password"]').fill('Parent123!');
  await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
  await page.waitForURL(/\/parent$/, { timeout: 15000 });
  await page.waitForTimeout(2000);
  await expect(page.getByText(/بوبي عارف عن طفلك|What Bobby knows about your child/)).toBeVisible();
});
