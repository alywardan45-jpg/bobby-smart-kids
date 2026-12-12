import { test, expect } from '@playwright/test';

const CHILD_PAGES = ['/child', '/stories', '/books', '/chat', '/quizzes', '/games', '/rewards'];
const PARENT_PAGES = ['/parent'];

for (const width of [360, 768, 1280]) {
  test(`responsive fit width ${width} (parent + child pages)`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 640 : 900 });
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('parent@bobby.local');
    await page.locator('input[type="password"]').fill('Parent123!');
    await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
    await page.waitForURL(/\/parent$/, { timeout: 15000 });
    await page.waitForTimeout(1200);

    for (const path of PARENT_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1800);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(`w=${width} ${path} overflowPx=${overflow} url=${page.url()}`);
      expect(overflow).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `test-results/resp2-${width}${path.replace(/\//g, '_')}.png` });
    }

    // Establish child session from the parent dashboard (real user flow)
    await page.goto('/parent', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const selectBtn = page.getByRole('button', { name: /ابدأ باسم الطفل|Start as child/i }).first();
    expect(await selectBtn.count()).toBeGreaterThan(0);
    await selectBtn.click();
    await page.waitForURL(/\/child$/, { timeout: 15000 });
    await page.waitForTimeout(1200);

    for (const path of CHILD_PAGES) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1800);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(`w=${width} ${path} overflowPx=${overflow} url=${page.url()}`);
      expect(page.url()).toContain('localhost:3000');
      expect(new URL(page.url()).pathname).toBe(path);
      expect(overflow).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `test-results/resp2-${width}${path.replace(/\//g, '_')}.png` });
    }
  });
}
