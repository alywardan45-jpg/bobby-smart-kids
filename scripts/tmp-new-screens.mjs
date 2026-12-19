import { chromium } from 'playwright-core';

const BASE = 'http://127.0.0.1:4184';
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const out = {};
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });

// Welcome (fresh install)
await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
out.welcomeShown = true;
await page.getByPlaceholder('اكتب اسمك هنا').fill('سارة');
await page.getByRole('button', { name: 'fox' }).click();
await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });
out.welcomeDone = true;
out.navTabs = await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button').allTextContents();

// Favorites empty
await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'مفضلتي' }).click();
await page.getByRole('heading', { name: /مفضلتي/ }).waitFor();
out.favEmpty = await page.getByText('لسه مفيش كتب مفضلة ❤️').isVisible();

// Achievements
await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'إنجازاتي' }).click();
await page.getByRole('heading', { name: /إنجازاتي/ }).waitFor();
out.achievementBadges = await page.getByText('أول كتاب').count();

// Parent gate: create PIN then night mode
await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'الأهل' }).click();
await page.getByPlaceholder(/أدخل رمزًا جديدًا/).waitFor({ timeout: 15000 });
await page.getByPlaceholder(/أدخل رمزًا جديدًا/).fill('2468');
await page.getByPlaceholder(/تأكيد الرمز/).fill('2468');
await page.getByRole('button', { name: /حفظ الرمز والدخول/ }).click();
await page.getByText('المظهر').waitFor({ timeout: 15000 });
await page.getByRole('button', { name: 'ليلي' }).click();
out.nightTheme = await page.evaluate(() => document.documentElement.dataset.theme);
await page.screenshot({ path: '/tmp/parent-night.png' });

// Back to library in night mode
await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/library-night.png' });
await page.setViewportSize({ width: 1280, height: 800 });
await page.waitForTimeout(300);
await page.screenshot({ path: '/tmp/library-night-desktop.png' });

out.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
out.errors = errors;
console.log(JSON.stringify(out, null, 2));
await browser.close();
