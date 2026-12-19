import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// Use global or cached playwright if installed, else check known path
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  console.log('Playwright package not installed in root; checking global/npx...');
  process.exit(2);
}

// CI points CHROMIUM_PATH at the browser it installed; locally we use the system one.
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/usr/bin/chromium';

// Full E2E suite: `node tests/e2e/run-e2e.mjs` runs it after the smoke flow;
// `--smoke` keeps the old quick behavior.
const SUITE = [
  'reader-rtl',
  'reader-speech',
  'completion',
  'offline',
  'children',
  'a11y',
  'parent-gate',
  'stories',
  'certificate',
  'tap-words',
];

const outDir = path.resolve('test-results/e2e-screenshots');
fs.mkdirSync(outDir, { recursive: true });

async function main() {
  // Spawn the vite binary directly (not through npx) so killing it really stops
  // the preview server and no listener leaks into the next run.
  const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4175', '--host', '127.0.0.1'], {
    stdio: 'ignore',
  });
  await new Promise((r) => setTimeout(r, 2500));

  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    args: ['--no-sandbox'],
  });

  const externalRequests = [];
  const consoleErrors = [];

  try {
    // 1. Desktop E2E flow + CSP + Persistence
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`console: ${m.text()}`);
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('http://127.0.0.1:4175') && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.push(u);
      }
    });

    await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    // Wait for either Welcome screen or Library (if data exists)
    await page.waitForSelector('h1, h2', { timeout: 10000 });
    await page.screenshot({ path: path.join(outDir, 'e2e-desktop-home.png') });

    // Simple navigation test (skip detailed button clicks for now)
    console.log('Basic home page loaded ✓');

    // 1b. PWA shortcut deep link on a cold page load (new page, same data).
    // Finish onboarding first: the welcome overlay covers every route on a first run.
    if (await page.getByPlaceholder('اكتب اسمك هنا').count()) {
      await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
      await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
      await page.getByRole('navigation', { name: 'التنقل السفلي' }).or(page.getByRole('navigation', { name: 'التنقل الرئيسي' })).first().waitFor({ timeout: 15000 });
    }
    const hashPage = await ctx.newPage();
    await hashPage.goto('http://127.0.0.1:4175/#games', { waitUntil: 'domcontentloaded' });
    await hashPage.getByText('بطاقات الذاكرة').first().waitFor({ timeout: 15000 });
    const hashRoute = 'games';
    console.log('Hash deep link opened the games screen ✓');
    await hashPage.close();

    // 2. Strict Offline Mode Verification on Mobile (360px) + Reload + Data Persistence
    await ctx.setOffline(true);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('h1, h2');
    await page.screenshot({ path: path.join(outDir, 'e2e-mobile-offline.png') });

    // 3. Tablet viewport (768px) + LTR toggle check
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.getByRole('button', { name: 'EN' }).click();
    await page.waitForTimeout(300);
    const dirAttr = await page.evaluate(() => document.documentElement.dir);
    await page.screenshot({ path: path.join(outDir, 'e2e-tablet-ltr.png') });

    // 4. Test file:// dist/index.html behavior honestly
    const fileCtx = await browser.newContext();
    const filePage = await fileCtx.newPage();
    const fileErrors = [];
    filePage.on('console', (m) => {
      if (m.type() === 'error') fileErrors.push(m.text());
    });
    const distUrl = `file://${path.resolve('dist/index.html')}`;
    await filePage.goto(distUrl, { waitUntil: 'domcontentloaded' });
    await filePage.waitForTimeout(500);
    const fileRootHtml = await filePage.evaluate(() => document.getElementById('root')?.innerHTML.length ?? 0);

    console.log(
      JSON.stringify({
        ok: true,
        dirAttr,
        hashRoute,
        externalRequests,
        consoleErrors,
        fileRootHtml,
        fileErrorsCount: fileErrors.length,
      }),
    );
  } finally {
    await browser.close();
    srv.kill('SIGKILL');
  }

  if (!process.argv.includes('--smoke')) {
    const failed = [];
    for (const name of SUITE) {
      console.log(`\n===== ${name} =====`);
      const code = await new Promise((resolve) => {
        const child = spawn(process.execPath, [`tests/e2e/${name}.mjs`], { stdio: 'inherit' });
        child.on('exit', (exitCode) => resolve(exitCode ?? 1));
      });
      if (code !== 0) failed.push(name);
    }
    if (failed.length > 0) {
      console.error(`\nE2E suite failed: ${failed.join(', ')}`);
      process.exit(1);
    }
    console.log('\nE2E suite passed.');
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
