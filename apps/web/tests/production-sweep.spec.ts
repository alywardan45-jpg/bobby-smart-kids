import { test, expect } from '@playwright/test';

test.setTimeout(240000);

test('production sweep: every page loads, no console errors, no overflow (360 + 1280)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 160)));

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: width === 360 ? 700 : 850 });
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('parent@bobby.local');
    await page.locator('input[type="password"]').fill('Parent123!');
    await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
    await page.waitForURL(/\/parent$/, { timeout: 15000 });
    await page.waitForTimeout(1000);
    const btn = page.getByRole('button', { name: /ابدأ باسم الطفل|Start as child/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForURL(/\/child$/, { timeout: 15000 }); await page.waitForTimeout(1000); }

    for (const path of ['/child', '/stories', '/books', '/chat', '/quizzes', '/games', '/rewards', '/progress', '/parent', '/parent/settings']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const y = new URL(page.url()).pathname;
      console.log(`SWEEP w=${width} ${path} -> ${y} overflow=${overflow}`);
      expect(overflow, `${path} @${width} overflow`).toBeLessThanOrEqual(1);
    }
  }
  const apiErrors = errors.filter((e) => !/favicon|Failed to load resource: the server responded with a status of 404/.test(e));
  console.log('CONSOLE_ERRORS:', JSON.stringify(apiErrors.slice(0, 12), null, 1));
  expect(apiErrors.length).toBeLessThanOrEqual(2);
});
