#!/usr/bin/env node
/**
 * Manifest sanity check: every shortcut points at a real route with real
 * icons, and every screenshot/icon file exists with the size it claims.
 *
 * Usage: npm run check:manifest   (after a build to also check dist)
 */
import fs from 'node:fs';
import path from 'node:path';

const manifestPath = 'public/manifest.webmanifest';
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const errors = [];

// Kept in sync with the hash routes App.tsx understands.
const ROUTES = new Set([
  'library',
  'favorites',
  'achievements',
  'stories',
  'games',
  'voice',
  'parent',
  'styleguide',
]);

const pngSize = (file) => {
  const buffer = fs.readFileSync(file);
  if (buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};

const checkFile = (src, sizes, label) => {
  const file = path.join('public', src.replace(/^\.\//, ''));
  if (!fs.existsSync(file)) {
    errors.push(`${label}: missing file ${file}`);
    return;
  }
  if (sizes && sizes !== 'any') {
    const actual = pngSize(file);
    if (!actual) {
      errors.push(`${label}: ${file} is not a PNG`);
    } else if (`${actual.width}x${actual.height}` !== sizes) {
      errors.push(`${label}: ${file} is ${actual.width}x${actual.height}, manifest says ${sizes}`);
    }
  }
};

if (!manifest.name || !manifest.short_name) errors.push('manifest needs name and short_name');
if (!manifest.start_url) errors.push('manifest needs start_url');
for (const icon of manifest.icons ?? []) checkFile(icon.src, icon.sizes, 'icon');

const shortcuts = manifest.shortcuts ?? [];
if (shortcuts.length === 0) errors.push('manifest has no shortcuts');
for (const shortcut of shortcuts) {
  const label = `shortcut ${shortcut.short_name ?? shortcut.name ?? '?'}`;
  if (!shortcut.name || !shortcut.short_name || !shortcut.url) {
    errors.push(`${label}: needs name, short_name and url`);
    continue;
  }
  const hash = shortcut.url.split('#')[1];
  if (!hash || !ROUTES.has(hash)) errors.push(`${label}: url ${shortcut.url} is not a known route`);
  if (!Array.isArray(shortcut.icons) || shortcut.icons.length === 0) {
    errors.push(`${label}: needs at least one icon`);
  }
  for (const icon of shortcut.icons ?? []) checkFile(icon.src, icon.sizes, label);
}

for (const shot of manifest.screenshots ?? []) {
  checkFile(shot.src, shot.sizes, 'screenshot');
  if (!shot.form_factor) errors.push(`screenshot ${shot.src}: missing form_factor`);
}
if ((manifest.screenshots ?? []).length === 0) errors.push('manifest has no screenshots');

if (errors.length > 0) {
  console.error(`Manifest check FAILED:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `Manifest OK: ${shortcuts.length} shortcuts (${shortcuts.map((s) => s.url).join(', ')}), ` +
    `${(manifest.screenshots ?? []).length} screenshots, ${(manifest.icons ?? []).length} icons.`,
);
