import JSZip from 'jszip';
import { z } from 'zod';
import { db } from '../database/db';

const BACKUP_VERSION = 1;

function sanitizeText(val: string): string {
  return val.replace(/<[^>]*>/g, '').replace(/javascript:/gi, '').trim();
}

const SafeString = z.string().transform(sanitizeText);

const ChildSchema = z.object({
  id: z.string().min(1),
  name: SafeString.pipe(z.string().min(1)),
  avatar: z.string().min(1),
  ageGroup: z.enum(['4-6', '7-9', '10-12']),
  readingLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  preferredLang: z.enum(['ar', 'en']),
  interests: z.array(SafeString),
  points: z.number().int().min(0),
  level: z.number().int().min(1),
  streakDays: z.number().int().min(0),
  lastActiveDate: z.string(),
  dailyGoalMinutes: z.number().int().min(1),
  createdAt: z.number(),
});

const StorySchema = z.object({
  id: z.string().min(1),
  titleAr: SafeString,
  titleEn: SafeString,
  descriptionAr: SafeString,
  descriptionEn: SafeString,
  coverEmoji: z.string(),
  coverImage: z.string().optional(),
  ageGroup: z.enum(['4-6', '7-9', '10-12']),
  readingLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  language: z.enum(['ar', 'en', 'both']),
  category: SafeString,
  tags: z.array(SafeString),
  chapters: z.array(
    z.object({
      id: z.string(),
      titleAr: SafeString,
      titleEn: SafeString,
      pages: z.array(
        z.object({
          id: z.string(),
          pageNumber: z.number(),
          textAr: SafeString,
          textEn: SafeString,
          illustrationEmoji: z.string().optional(),
          illustrationImage: z.string().optional(),
          audioUrl: z.string().optional(),
        }),
      ),
    }),
  ),
  quizId: z.string().optional(),
  rewardPoints: z.number().min(0),
  archived: z.boolean().optional(),
  createdAt: z.number(),
});

const BookSchema = z.object({
  id: z.string().min(1),
  titleAr: SafeString,
  titleEn: SafeString,
  author: SafeString,
  descriptionAr: SafeString,
  descriptionEn: SafeString,
  coverEmoji: z.string(),
  ageGroup: z.enum(['4-6', '7-9', '10-12']),
  readingLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  language: z.enum(['ar', 'en', 'both']),
  category: SafeString,
  pagesCount: z.number().int().min(1),
  contentAr: z.array(SafeString),
  contentEn: z.array(SafeString),
  createdAt: z.number(),
});

const BackupSchema = z.object({
  version: z.number().int().min(1),
  exportedAt: z.number(),
  data: z.object({
    children: z.array(ChildSchema).default([]),
    stories: z.array(StorySchema).default([]),
    books: z.array(BookSchema).default([]),
    readingProgress: z.array(z.object({ id: z.string(), childId: z.string(), itemType: z.enum(['story', 'book']), itemId: z.string(), currentChapterIndex: z.number(), currentPageIndex: z.number(), completed: z.boolean(), favorite: z.boolean(), lastReadAt: z.number() })).default([]),
    quizzes: z.array(z.object({ id: z.string(), titleAr: SafeString, titleEn: SafeString, storyId: z.string().optional(), ageGroup: z.enum(['4-6', '7-9', '10-12']), difficulty: z.enum(['easy', 'medium', 'hard']), questions: z.array(z.any()), rewardPoints: z.number(), createdAt: z.number() })).default([]),
    quizAttempts: z.array(z.object({ id: z.string(), childId: z.string(), quizId: z.string(), score: z.number(), totalQuestions: z.number(), correctCount: z.number(), answers: z.record(z.string()), pointsAwarded: z.number(), completedAt: z.number() })).default([]),
    gameResults: z.array(z.object({ id: z.string(), childId: z.string(), gameKey: z.string(), difficulty: z.enum(['easy', 'medium', 'hard']), score: z.number(), pointsAwarded: z.number(), durationSeconds: z.number(), completedAt: z.number() })).default([]),
    achievements: z.array(z.object({ id: z.string(), childId: z.string(), achievementKey: z.string(), titleAr: SafeString, titleEn: SafeString, icon: z.string(), unlockedAt: z.number() })).default([]),
    conversations: z.array(z.object({ id: z.string(), childId: z.string(), title: SafeString, mode: z.enum(['local', 'voice', 'gemini-voice']).transform((m) => (m === 'local' ? 'local' : 'voice')), createdAt: z.number(), updatedAt: z.number() })).default([]),
    messages: z.array(z.object({ id: z.string(), conversationId: z.string(), role: z.enum(['user', 'bobby']), text: SafeString, createdAt: z.number() })).default([]),
  }),
});

export async function exportBackupJson(includeConversations = false): Promise<string> {
  const payload = {
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    data: {
      children: await db.children.toArray(),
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
  if (/AIza[0-9A-Za-z-_]{20,}|sk_[0-9a-f]{32,}/.test(json)) {
    throw new Error('تم رصد مفتاح غير مسموح بتصديره في النسخة الاحتياطية');
  }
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

export async function restoreBackupJson(
  rawText: string,
  mode: 'merge' | 'replace' = 'merge',
): Promise<{ importedRecords: number }> {
  let rawObj: unknown;
  try {
    rawObj = JSON.parse(rawText);
  } catch {
    throw new Error('ملف JSON تالف ولا يمكن قراءته');
  }
  const parsed = BackupSchema.safeParse(rawObj);
  if (!parsed.success) {
    throw new Error('ملف النسخة الاحتياطية غير صالح أو يحتوي على بيانات غير متوافقة');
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
