import JSZip from 'jszip';
import { z } from 'zod';
import { db } from '../database/db';

const BACKUP_VERSION = 1;

const BackupSchema = z.object({
  version: z.number(),
  exportedAt: z.number(),
  data: z.object({
    children: z.array(z.any()).default([]),
    parentSettings: z.array(z.any()).default([]),
    stories: z.array(z.any()).default([]),
    books: z.array(z.any()).default([]),
    readingProgress: z.array(z.any()).default([]),
    quizzes: z.array(z.any()).default([]),
    quizAttempts: z.array(z.any()).default([]),
    gameResults: z.array(z.any()).default([]),
    achievements: z.array(z.any()).default([]),
    conversations: z.array(z.any()).default([]),
    messages: z.array(z.any()).default([]),
  }),
});

export async function exportBackupJson(includeConversations = false): Promise<string> {
  const payload = {
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    data: {
      children: await db.children.toArray(),
      parentSettings: await db.parentSettings.toArray(),
      stories: await db.stories.toArray(),
      books: await db.books.toArray(),
      readingProgress: await db.readingProgress.toArray(),
      quizzes: await db.quizzes.toArray(),
      quizAttempts: await db.quizAttempts.toArray(),
      gameResults: await db.gameResults.toArray(),
      achievements: await db.achievements.toArray(),
      conversations: includeConversations ? await db.conversations.toArray() : [],
      messages: includeConversations ? await db.messages.toArray() : [],
    },
  };

  const json = JSON.stringify(payload, null, 2);
  await db.backups.add({
    id: `bak_${Date.now()}`,
    format: 'json',
    sizeBytes: new Blob([json]).size,
    createdAt: Date.now(),
  });
  return json;
}

export async function exportBackupZip(includeConversations = false): Promise<Blob> {
  const zip = new JSZip();
  const json = await exportBackupJson(includeConversations);
  zip.file('backup.json', json);

  const files = await db.uploadedFiles.toArray();
  const mediaFolder = zip.folder('media');
  if (mediaFolder) {
    for (const f of files) {
      mediaFolder.file(`${f.id}_${f.name}`, f.blob);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  await db.backups.add({
    id: `bak_zip_${Date.now()}`,
    format: 'zip',
    sizeBytes: blob.size,
    createdAt: Date.now(),
  });
  return blob;
}

export async function restoreBackupJson(rawText: string, mode: 'merge' | 'replace' = 'merge'): Promise<{ importedRecords: number }> {
  const parsed = BackupSchema.safeParse(JSON.parse(rawText));
  if (!parsed.success) {
    throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف');
  }
  const { version, data } = parsed.data;
  if (version > BACKUP_VERSION) {
    throw new Error(`إصدار النسخة الاحتياطية (${version}) أحدث من التطبيق الحالي`);
  }

  let count = 0;
  await db.transaction(
    'rw',
    [
      db.children,
      db.parentSettings,
      db.stories,
      db.books,
      db.readingProgress,
      db.quizzes,
      db.quizAttempts,
      db.gameResults,
      db.achievements,
      db.conversations,
      db.messages,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.children.clear(),
          db.stories.clear(),
          db.books.clear(),
          db.readingProgress.clear(),
          db.quizzes.clear(),
          db.quizAttempts.clear(),
          db.gameResults.clear(),
          db.achievements.clear(),
          db.conversations.clear(),
          db.messages.clear(),
        ]);
      }

      const putAll = async <T,>(table: { bulkPut: (items: T[]) => Promise<unknown> }, items: T[]) => {
        if (items.length > 0) {
          await table.bulkPut(items);
          count += items.length;
        }
      };

      await putAll(db.children, data.children);
      await putAll(db.parentSettings, data.parentSettings);
      await putAll(db.stories, data.stories);
      await putAll(db.books, data.books);
      await putAll(db.readingProgress, data.readingProgress);
      await putAll(db.quizzes, data.quizzes);
      await putAll(db.quizAttempts, data.quizAttempts);
      await putAll(db.gameResults, data.gameResults);
      await putAll(db.achievements, data.achievements);
      await putAll(db.conversations, data.conversations);
      await putAll(db.messages, data.messages);
    },
  );

  return { importedRecords: count };
}
