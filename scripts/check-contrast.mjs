#!/usr/bin/env node
/**
 * Contrast audit for the Bobby Smart Kids palette.
 *
 * Parses the hex values declared in src/styles/tokens.css and checks the
 * pairs the design relies on. Exits 1 when a required pair drops below its
 * WCAG minimum (4.5:1 for text, 3:1 for large text / non-text UI).
 *
 * Color policy: --shelf-700 / --teal-700 carry text and meaningful icons;
 * the 500 steps are decoration only (shadows, borders, gradients, large art).
 *
 * Usage: npm run check:contrast
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8');

/** @type {Record<string, string>} */
const tokens = {};
for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) {
  tokens[match[1]] = match[2].toUpperCase();
}

const channel = (value) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const token = (name) => {
  const value = tokens[name];
  if (!value) throw new Error(`Token ${name} not found in tokens.css`);
  return value;
};

/**
 * Required pairs: a failure exits 1.
 * min 4.5 = normal text, min 3 = large text / meaningful non-text UI.
 */
const required = [
  // Text
  { fg: '--ink', bg: '--bg', min: 7, label: 'Body text on page background (AAA)' },
  { fg: '--peach-700', bg: '--peach-50', min: 4.5, label: 'Shelf 4-6 text on surface' },
  { fg: '--lav-700', bg: '--lav-50', min: 4.5, label: 'Shelf 7-9 text on surface' },
  { fg: '--mint-700', bg: '--mint-50', min: 4.5, label: 'Shelf 10-12 text on surface' },
  { fg: '--white', bg: '--peach-700', min: 4.5, label: 'White on active 4-6 chip' },
  { fg: '--white', bg: '--lav-700', min: 4.5, label: 'White on active 7-9 chip' },
  { fg: '--white', bg: '--mint-700', min: 4.5, label: 'White on active 10-12 chip' },
  { fg: '--white', bg: '--teal-700', min: 4.5, label: 'White on primary CTA / read-aloud' },
  // Non-text: progress bars, rings, page dots
  { fg: '--peach-700', bg: '--bg', min: 3, label: 'Progress / ring (4-6) on page' },
  { fg: '--lav-700', bg: '--bg', min: 3, label: 'Progress / ring (7-9) on page' },
  { fg: '--mint-700', bg: '--bg', min: 3, label: 'Progress / ring (10-12) on page' },
  { fg: '--teal-700', bg: '--bg', min: 3, label: 'Read-aloud ring on page' },
  { fg: '--heart-700', bg: '--bg', min: 3, label: 'Favorite heart icon on page' },
  // App-wide night mode
  { fg: '--night-ink', bg: '--night-bg', min: 7, label: 'Night body text on background' },
  { fg: '--night-ink-muted', bg: '--night-bg', min: 4.5, label: 'Night secondary text on background' },
  { fg: '--night-ink', bg: '--night-surface', min: 4.5, label: 'Night text on surface' },
  { fg: '--peach-300', bg: '--night-bg', min: 4.5, label: 'Night active tab (4-6)' },
  { fg: '--lav-300', bg: '--night-bg', min: 4.5, label: 'Night active tab (7-9)' },
  { fg: '--mint-300', bg: '--night-bg', min: 4.5, label: 'Night active tab (10-12)' },
];

/** Advisory pairs: reported for awareness, never fail the run. */
const advisory = [
  { fg: '--white', bg: '--teal', label: 'White on --teal 500 (decoration only)' },
  { fg: '--white', bg: '--peach-500', label: 'White on --peach-500 (decoration only)' },
  { fg: '--white', bg: '--lav-500', label: 'White on --lav-500 (decoration only)' },
  { fg: '--white', bg: '--mint-500', label: 'White on --mint-500 (decoration only)' },
  { fg: '--ink', bg: '--heart', label: 'Ink on favorite heart' },
  { fg: '--white', bg: '--heart', label: 'White on favorite heart' },
  { fg: '--heart', bg: '--bg', label: 'Heart 500 on page (decoration only)' },
  { fg: '--teal', bg: '--bg', label: 'Teal 500 on page (decoration only)' },
];

let failed = false;
console.log('Required pairs');
for (const { fg, bg, min, label } of required) {
  const ratio = contrast(token(fg), token(bg));
  const ok = ratio >= min;
  failed ||= !ok;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${ratio.toFixed(2).padStart(5)}:1  (min ${min})  ${label}: ${fg} on ${bg}`,
  );
}

console.log('\nAdvisory pairs');
for (const { fg, bg, label } of advisory) {
  const ratio = contrast(token(fg), token(bg));
  const tag = ratio >= 4.5 ? 'AA   ' : ratio >= 3 ? 'LARGE' : 'LOW  ';
  console.log(`${tag} ${ratio.toFixed(2).padStart(5)}:1  ${label}`);
}

if (failed) {
  console.error('\nContrast check failed: a required pair is below its WCAG minimum.');
}
process.exit(failed ? 1 : 0);
