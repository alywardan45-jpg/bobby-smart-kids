#!/usr/bin/env node
/**
 * Initial-JS budget guard.
 *
 * "Initial JS" = every script the browser must fetch before the app renders:
 * <script src> plus <link rel="modulepreload"> entries in dist/index.html.
 * Lazy route chunks are not counted. Budget: 200 KB gzip.
 *
 * Usage: npm run build && npm run check:bundle
 */
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BUDGET_BYTES = 200 * 1024;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');

if (!existsSync(indexPath)) {
  console.error('dist/index.html not found - run `npm run build` first.');
  process.exit(1);
}

const html = readFileSync(indexPath, 'utf8');
const refs = new Set();
for (const match of html.matchAll(/<script[^>]+src="([^"]+)"/g)) refs.add(match[1]);
for (const match of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)) {
  refs.add(match[1]);
}
for (const match of html.matchAll(/<link[^>]+href="([^"]+)"[^>]+rel="modulepreload"/g)) {
  refs.add(match[1]);
}

if (refs.size === 0) {
  console.error('No initial scripts found in dist/index.html.');
  process.exit(1);
}

const rows = [];
let total = 0;
for (const ref of refs) {
  const rel = ref.replace(/^\.\//, '').replace(/^\//, '');
  const file = path.join(dist, rel);
  if (!existsSync(file)) {
    console.error(`Missing initial asset: ${ref}`);
    process.exit(1);
  }
  const gzip = gzipSync(readFileSync(file)).length;
  total += gzip;
  rows.push({ file: rel, gzip });
}

rows.sort((a, b) => b.gzip - a.gzip);
console.log('Initial JS (gzip)');
for (const row of rows) {
  console.log(`${(row.gzip / 1024).toFixed(1).padStart(7)} KB  ${row.file}`);
}
console.log('-'.repeat(40));
console.log(`${(total / 1024).toFixed(1).padStart(7)} KB  total (budget ${BUDGET_BYTES / 1024} KB)`);

if (total > BUDGET_BYTES) {
  console.error(`\nFAIL: initial JS is ${((total / BUDGET_BYTES) * 100).toFixed(0)}% of the budget.`);
  process.exit(1);
}
console.log('\nPASS: initial JS within budget.');
