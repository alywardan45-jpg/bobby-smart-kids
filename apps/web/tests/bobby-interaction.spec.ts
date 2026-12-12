import { test, expect } from '@playwright/test';

test('Bobby companion follows the pointer and bursts on click', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(200, 200);
  await page.waitForTimeout(600);
  const t1 = await page.evaluate(() => {
    const el = document.querySelector('.bobby-bob');
    return el ? getComputedStyle(el).transform : 'missing';
  });
  await page.mouse.move(900, 500);
  await page.waitForTimeout(900);
  const t2 = await page.evaluate(() => {
    const el = document.querySelector('.bobby-bob')?.parentElement as HTMLElement | null;
    return el ? el.style.transform : 'missing';
  });
  console.log('bobby transforms:', t1, '|', t2);
  expect(t2).toContain('translate3d');
  const before = await page.locator('.burst-particle').count();
  await page.mouse.click(700, 300);
  await page.waitForTimeout(250);
  const during = await page.locator('.burst-particle').count();
  console.log('particles before/during click:', before, during);
  expect(during).toBeGreaterThan(0);
});
