#!/usr/bin/env node
/**
 * Lighthouse audit for Bobby Smart Kids.
 *
 * Boots a real `vite preview` of dist/, launches headless Chromium with a
 * remote-debugging port, runs Lighthouse mobile emulation (4x CPU / slow 4G
 * throttling) against the welcome screen, prints the measured metrics, writes
 * docs/lighthouse-report.json and updates the Lighthouse block inside
 * docs/quality-report.md.
 *
 * Targets: Performance ≥90, Accessibility ≥95, Best Practices ≥95,
 *          CLS < 0.05, LCP < 2.5s.
 *
 * Usage: npm run build && node scripts/lighthouse.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { default: lighthouse } = require('lighthouse');

const root = path.resolve('.');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForHttp(url, timeoutMs = 20000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}: ${lastError instanceof Error ? lastError.message : lastError}`);
}

function findChromium() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error('No Chromium/Chrome binary found. Set CHROME_PATH.');
  return found;
}

function formatSection(report) {
  const mark = (ok) => (ok ? '✅' : '⚠️');
  return `<!-- LIGHTHOUSE:START -->
## Lighthouse (Mobile, 4× CPU throttling)

- **Performance**: ${report.performance}/100 ${mark(report.performance >= 90)}
- **Accessibility**: ${report.accessibility}/100 ${mark(report.accessibility >= 95)}
- **Best Practices**: ${report.bestPractices}/100 ${mark(report.bestPractices >= 95)}
- **CLS**: ${report.cls.toFixed(3)} ${mark(report.cls < 0.05)}
- **LCP**: ${(report.lcp / 1000).toFixed(2)}s ${mark(report.lcp < 2500)}
- **FCP**: ${(report.fcp / 1000).toFixed(2)}s
- **TBT**: ${report.tbt.toFixed(0)} ms
- **Lighthouse version**: ${report.lighthouseVersion} — measured ${report.fetchTime}

<!-- LIGHTHOUSE:END -->`;
}

async function main() {
  const previewPort = await getFreePort();
  const cdpPort = await getFreePort();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bobby-lh-profile-'));
  const url = `http://127.0.0.1:${previewPort}/`;

  const srv = spawn(
    process.execPath,
    [
      path.join(root, 'node_modules/vite/bin/vite.js'),
      'preview',
      '--port',
      String(previewPort),
      '--strictPort',
      '--host',
      '127.0.0.1',
    ],
    { stdio: 'ignore' },
  );

  let chrome;
  try {
    await waitForHttp(url);
    chrome = spawn(
      findChromium(),
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--no-first-run',
        `--remote-debugging-port=${cdpPort}`,
        `--user-data-dir=${profileDir}`,
        'about:blank',
      ],
      { stdio: 'ignore' },
    );
    await waitForHttp(`http://127.0.0.1:${cdpPort}/json/version`);

    const result = await lighthouse(url, {
      port: cdpPort,
      onlyCategories: ['performance', 'accessibility', 'best-practices'],
      formFactor: 'mobile',
      throttling: {
        rttMs: 150,
        throughputKbps: 1638.4,
        cpuSlowdownMultiplier: 4,
      },
      screenEmulation: {
        mobile: true,
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
      },
      logLevel: 'error',
      output: 'json',
    });

    if (!result || !result.lhr) throw new Error('Lighthouse returned no result.');
    if (result.lhr.runtimeError) {
      throw new Error(`Lighthouse runtime error: ${result.lhr.runtimeError.code} — ${result.lhr.runtimeError.message}`);
    }

    const { lhr } = result;
    const report = {
      performance: Math.round((lhr.categories.performance?.score ?? 0) * 100),
      accessibility: Math.round((lhr.categories.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((lhr.categories['best-practices']?.score ?? 0) * 100),
      cls: lhr.audits['cumulative-layout-shift']?.numericValue ?? 0,
      lcp: lhr.audits['largest-contentful-paint']?.numericValue ?? 0,
      fcp: lhr.audits['first-contentful-paint']?.numericValue ?? 0,
      tbt: lhr.audits['total-blocking-time']?.numericValue ?? 0,
      lighthouseVersion: lhr.lighthouseVersion,
      fetchTime: lhr.fetchTime,
    };

    console.log(JSON.stringify(report, null, 2));

    fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
    fs.writeFileSync(
      path.join(root, 'docs/lighthouse-report.json'),
      `${JSON.stringify(report, null, 2)}\n`,
      'utf8',
    );

    const section = formatSection(report);
    const reportPath = path.join(root, 'docs/quality-report.md');
    let md = fs.existsSync(reportPath)
      ? fs.readFileSync(reportPath, 'utf8')
      : '# تقرير الجودة — Bobby Smart Kids\n';
    const markerPattern = /<!-- LIGHTHOUSE:START -->[\s\S]*?<!-- LIGHTHOUSE:END -->/;
    if (markerPattern.test(md)) {
      md = md.replace(markerPattern, section);
    } else {
      md = `${section}\n\n${md}`;
    }
    fs.writeFileSync(reportPath, md, 'utf8');

    const passed =
      report.performance >= 90 &&
      report.accessibility >= 95 &&
      report.bestPractices >= 95 &&
      report.cls < 0.05 &&
      report.lcp < 2500;
    if (!passed) {
      console.error('\n⚠️  Some metrics are below target.');
      process.exitCode = 1;
    } else {
      console.log('\n✅ Lighthouse targets met and docs/quality-report.md updated.');
    }
  } finally {
    if (chrome && !chrome.killed) chrome.kill('SIGKILL');
    srv.kill('SIGKILL');
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
