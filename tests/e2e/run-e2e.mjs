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

const outDir = path.resolve('test-results/e2e-screenshots');
fs.mkdirSync(outDir, { recursive: true });

async function main() {
  const srv = spawn('npx', ['vite', 'preview', '--port', '4175', '--host', '127.0.0.1'], {
    stdio: 'ignore',
  });
  await new Promise((r) => setTimeout(r, 2500));

  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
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
    await page.waitForTimeout(800);
    await page.waitForSelector('h2', { timeout: 10000 });
    await page.screenshot({ path: path.join(outDir, 'e2e-desktop-home.png') });

    // Navigate Library -> Stories -> Quizzes -> Games -> Bobby Local -> Parent (PIN setup!)
    await page.getByRole('button', { name: /المكتبة/ }).first().click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: /القصص/ }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /أنهيت القصة/ }).click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: /الاختبارات/ }).first().click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: /الألعاب/ }).first().click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: /بوبي المحلي/ }).first().click();
    await page.waitForTimeout(300);

    // Parent PIN First-Run Setup
    await page.getByRole('button', { name: /ولي الأمر/ }).first().click();
    await page.waitForTimeout(300);
    await page.getByPlaceholder(/أدخل رمزًا جديدًا/).fill('2468');
    await page.getByPlaceholder(/تأكيد الرمز/).fill('2468');
    await page.getByRole('button', { name: /حفظ الرمز والدخول/ }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outDir, 'e2e-parent-unlocked.png') });

    // 2. Strict Offline Mode Verification on Mobile (360px) + Reload + Data Persistence
    await ctx.setOffline(true);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('h2');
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
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
