import 'dotenv/config';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const MAX_BATCH_BYTES = 16 * 1024 * 1024;

type BookSection = { heading: string; text: string };
type ImportBook = {
  sourceId: string;
  title: string;
  author: string;
  description?: string;
  coverEmoji?: string;
  coverUrl?: string;
  category: string;
  ageMin: number;
  ageMax: number;
  readingLevel: number;
  language: 'ar' | 'en';
  isbn13?: string;
  publicationYear?: number;
  subjects?: string[];
  sourceUrl: string;
  license?: string;
  content: BookSection[];
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

function validIsbn13(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const digits = value.replace(/[-\s]/g, '');
  if (!/^\d{13}$/.test(digits)) return false;
  const sum = digits.slice(0, 12).split('').reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === Number(digits[12]);
}

function validateBook(value: unknown, lineNo: number, sourceName: string, defaultLicense: string): Prisma.BookCreateManyInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`line ${lineNo}: expected a JSON object`);
  const item = value as Partial<ImportBook>;
  const text = (candidate: unknown, key: string, minLength = 1) => {
    if (typeof candidate !== 'string' || candidate.trim().length < minLength) throw new Error(`line ${lineNo}: ${key} is required`);
    return candidate.trim();
  };
  const integer = (candidate: unknown, key: string, min: number, max: number) => {
    if (!Number.isInteger(candidate) || (candidate as number) < min || (candidate as number) > max) throw new Error(`line ${lineNo}: ${key} must be an integer from ${min} to ${max}`);
    return candidate as number;
  };

  const sourceId = text(item.sourceId, 'sourceId');
  const title = text(item.title, 'title');
  const author = text(item.author, 'author');
  const language = item.language;
  if (language !== 'ar' && language !== 'en') throw new Error(`line ${lineNo}: language must be ar or en`);
  const ageMin = integer(item.ageMin, 'ageMin', 2, 14);
  const ageMax = integer(item.ageMax, 'ageMax', 2, 14);
  if (ageMax < ageMin) throw new Error(`line ${lineNo}: ageMax must be greater than or equal to ageMin`);
  const readingLevel = integer(item.readingLevel, 'readingLevel', 1, 5);
  if (!Array.isArray(item.content) || item.content.length === 0) throw new Error(`line ${lineNo}: content must contain at least one readable section`);
  const content = item.content.map((section, index) => {
    if (!section || typeof section !== 'object') throw new Error(`line ${lineNo}: content section ${index + 1} is invalid`);
    return { heading: text(section.heading, `content[${index}].heading`), text: text(section.text, `content[${index}].text`) };
  });
  if (!isHttpsUrl(item.sourceUrl)) throw new Error(`line ${lineNo}: sourceUrl must be an HTTPS attribution/source page`);
  const license = item.license ? text(item.license, 'license') : defaultLicense;
  if (item.isbn13 !== undefined && !validIsbn13(item.isbn13)) throw new Error(`line ${lineNo}: isbn13 is not a valid ISBN-13`);
  const publicationYear = item.publicationYear === undefined ? undefined : integer(item.publicationYear, 'publicationYear', 1400, 2100);
  const subjects = item.subjects ?? [];
  if (!Array.isArray(subjects) || subjects.some((subject) => typeof subject !== 'string')) throw new Error(`line ${lineNo}: subjects must be an array of strings`);
  if (item.coverUrl !== undefined && item.coverUrl !== null && !isHttpsUrl(item.coverUrl)) throw new Error(`line ${lineNo}: coverUrl must be HTTPS`);

  return {
    title, author, description: typeof item.description === 'string' ? item.description.trim() : '',
    coverEmoji: item.coverEmoji ?? '📚', coverUrl: item.coverUrl ?? undefined,
    category: text(item.category, 'category'), ageMin, ageMax, readingLevel, language,
    isbn13: item.isbn13?.replace(/[-\s]/g, ''), publicationYear, subjects,
    sourceName, sourceId: `${sourceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}:${sourceId}`,
    sourceUrl: item.sourceUrl, license, content: content as unknown as Prisma.InputJsonValue,
    status: process.env.BOOKS_IMPORT_STATUS === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
  };
}

async function main() {
  const file = requiredEnv('BOOKS_IMPORT_FILE');
  const sourceName = requiredEnv('BOOKS_IMPORT_SOURCE');
  const defaultLicense = requiredEnv('BOOKS_IMPORT_LICENSE');
  const publishRequested = process.env.BOOKS_IMPORT_STATUS === 'PUBLISHED';
  const dryRun = process.env.BOOKS_IMPORT_DRY_RUN === 'true';
  if (publishRequested && (process.env.BOOKS_IMPORT_RIGHTS_REVIEWED !== 'true' || process.env.BOOKS_IMPORT_CHILD_REVIEWED !== 'true')) {
    throw new Error('Publishing imports requires BOOKS_IMPORT_RIGHTS_REVIEWED=true and BOOKS_IMPORT_CHILD_REVIEWED=true after documented review');
  }

  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let batch: Prisma.BookCreateManyInput[] = [];
  let batchBytes = 0;
  let lineNo = 0;
  let accepted = 0;
  let inserted = 0;
  const flushBatch = async () => {
    if (!batch.length) return;
    const count = batch.length;
    if (!dryRun) {
      const result = await prisma.book.createMany({ data: batch, skipDuplicates: true });
      inserted += result.count;
      if (inserted && inserted % 10_000 < count) console.log(`Processed ${accepted} records; inserted ${inserted}`);
    }
    batch = [];
    batchBytes = 0;
  };
  for await (const line of lines) {
    lineNo++;
    if (!line.trim()) continue;
    const lineBytes = Buffer.byteLength(line, 'utf8');
    if (lineBytes > MAX_BATCH_BYTES) throw new Error(`line ${lineNo}: record exceeds the 16 MiB safety limit`);
    if (batch.length && batchBytes + lineBytes > MAX_BATCH_BYTES) await flushBatch();
    let raw: unknown;
    try { raw = JSON.parse(line); } catch { throw new Error(`line ${lineNo}: invalid JSON`); }
    batch.push(validateBook(raw, lineNo, sourceName, defaultLicense));
    batchBytes += lineBytes;
    accepted++;
  }
  await flushBatch();
  if (dryRun) console.log(`Validation complete: ${accepted} valid records. No database changes were made. Intended status: ${publishRequested ? 'PUBLISHED' : 'DRAFT'}.`);
  else console.log(`Import complete: ${accepted} valid records, ${inserted} inserted, ${accepted - inserted} duplicate source IDs skipped. Status: ${publishRequested ? 'PUBLISHED' : 'DRAFT'}.`);
}

main()
  .catch((error) => { console.error(`Book import failed: ${error instanceof Error ? error.message : 'unknown error'}`); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
