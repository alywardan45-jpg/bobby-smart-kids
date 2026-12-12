import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 640 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1280', width: 1280, height: 800 },
];

for (const vp of VIEWPORTS) {
  test(`landing + login fit ${vp.name} without horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    const overflowHome = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${vp.name} home overflowPx=`, overflowHome);
    expect(overflowHome).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/responsive-${vp.name}-home.png`, fullPage: false });
    await page.goto('/login');
    const overflowLogin = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${vp.name} login overflowPx=`, overflowLogin);
    expect(overflowLogin).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/responsive-${vp.name}-login.png`, fullPage: false });
  });
}
