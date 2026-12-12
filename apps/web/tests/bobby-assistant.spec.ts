import { test, expect } from '@playwright/test';

// Floating Gemini assistant: visible on child pages, hidden on /chat (full-page assistant there),
// answers feeling/story intents through the real API.
test('floating Bobby assistant opens on child pages and hides on /chat', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/login');
  await page.locator('input[type="email"]').fill('parent@bobby.local');
  await page.locator('input[type="password"]').fill('Parent123!');
  await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
  await page.waitForURL(/\/parent$/, { timeout: 15000 });
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /ابدأ باسم الطفل|Start as child/i }).first().click();
  await page.waitForURL(/\/child$/, { timeout: 15000 });
  await page.waitForTimeout(1500);

  // FAB present, panel closed
  const fab = page.getByRole('button', { name: /كلم بوبي الذكي|Talk to smart Bobby/i });
  await expect(fab).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // Open and ask something the assistant understands without a model round-trip latency being required
  await fab.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const panelOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(panelOverflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: 'test-results/bobby-assistant-open-360.png' });
  const input = page.getByLabel(/رسالتك لبوبي|Your message to Bobby/i);
  await input.fill('أنا زهقان');
  await input.press('Enter');
  await page.waitForTimeout(6000);
  const dialogText = await page.getByRole('dialog').innerText();
  expect(dialogText).toMatch(/زهقت|فهمتك|قصة|لعبة/);

  // Hidden on the full chat page
  await page.goto('/chat');
  await page.waitForTimeout(1500);
  await expect(page.getByRole('button', { name: /كلم بوبي الذكي|Talk to smart Bobby/i })).toHaveCount(0);
});
