import 'fake-indexeddb/auto';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BOOKS_4_6 } from '../../src/database/books/books-4-6';
import { BOOKS_7_9 } from '../../src/database/books/books-7-9';
import { BOOKS_10_12 } from '../../src/database/books/books-10-12';
import { SEED_VERSION, SEED_VERSION_HASH } from '../../src/database/seed';

/** Deterministic JSON (object keys sorted) so the hash only tracks content. */
const stableStringify = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
};

const catalogueHash = (): { hash: string; count: number } => {
  const books = [...BOOKS_4_6, ...BOOKS_7_9, ...BOOKS_10_12].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  const hash = createHash('sha256').update(stableStringify(books)).digest('hex').slice(0, 16);
  return { hash, count: books.length };
};

describe('Seed version guard', () => {
  it('book catalogue hash matches SEED_VERSION_HASH (bump SEED_VERSION when it changes)', () => {
    const { hash, count } = catalogueHash();
    expect(
      hash,
      `محتوى الـ ${count} كتاب اتغير من غير ما تزوّد SEED_VERSION (الحالي ${SEED_VERSION}). ` +
        `زوّد SEED_VERSION وحدّث SEED_VERSION_HASH من "${SEED_VERSION_HASH}" لـ "${hash}".`,
    ).toBe(SEED_VERSION_HASH);
  });
});
