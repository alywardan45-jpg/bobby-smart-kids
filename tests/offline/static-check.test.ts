import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function walkDir(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkDir(full));
    else if (/\.(ts|tsx|css|html)$/.test(entry.name)) results.push(full);
  }
  return results;
}

describe('Strict Offline & Security Static Audit', () => {
  const srcDir = path.resolve(__dirname, '../../src');
  const files = walkDir(srcDir);

  it('has zero external CDN, font, image, or API URLs in the frontend (voice goes via our backend)', () => {
    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (/https?:\/\/|wss?:\/\//i.test(content)) {
        violations.push(path.relative(srcDir, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it('has zero hardcoded API keys (Google AI or ElevenLabs style)', () => {
    const hits: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (/AIza[0-9A-Za-z-_]{20,}|sk_[0-9a-f]{32,}/.test(content)) hits.push(file);
    }
    expect(hits).toEqual([]);
  });

  it('has no browser speech-synthesis voices and no legacy voice provider integration', () => {
    const hits: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (/speechSynthesis|SpeechSynthesisUtterance/.test(content)) hits.push(file);
      // Migration shims in db.ts/backup.ts may mention the legacy table/mode
      // name solely to upgrade existing installs; no integration may remain.
      if (/gemini-live|GeminiLive|VITE_GEMINI|BUILTIN_GEMINI/.test(content)) hits.push(file);
    }
    expect(hits).toEqual([]);
  });
});
