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

  it('has zero external CDN, font, image, or API URLs outside Gemini Live client', () => {
    const violations: string[] = [];
    for (const file of files) {
      if (file.endsWith(path.join('integrations', 'gemini-live', 'client.ts'))) continue;
      const content = fs.readFileSync(file, 'utf8');
      if (/https?:\/\/|wss?:\/\//i.test(content)) {
        violations.push(path.relative(srcDir, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it('has zero hardcoded Google AI API keys (AIza...)', () => {
    const hits: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (/AIza[0-9A-Za-z-_]{20,}/.test(content)) hits.push(file);
    }
    expect(hits).toEqual([]);
  });
});
