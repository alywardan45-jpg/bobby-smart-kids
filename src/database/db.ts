import Dexie, { type Table } from 'dexie';
import type {
  BackupRecord,
  Book,
  ChildAchievement,
  ChildProfile,
  GameResult,
  GeminiTranscript,
  LearningSession,
  LocalConversation,
  LocalMessage,
  ParentSettings,
  Quiz,
  QuizAttempt,
  ReadingProgress,
  Story,
  UploadedFile,
} from '../types/models';

export class BobbyDatabase extends Dexie {
  children!: Table<ChildProfile, string>;
  parentSettings!: Table<ParentSettings, string>;
  stories!: Table<Story, string>;
  books!: Table<Book, string>;
  readingProgress!: Table<ReadingProgress, string>;
  quizzes!: Table<Quiz, string>;
  quizAttempts!: Table<QuizAttempt, string>;
  gameResults!: Table<GameResult, string>;
  achievements!: Table<ChildAchievement, string>;
  conversations!: Table<LocalConversation, string>;
  messages!: Table<LocalMessage, string>;
  uploadedFiles!: Table<UploadedFile, string>;
  backups!: Table<BackupRecord, string>;
  learningSessions!: Table<LearningSession, string>;
  geminiTranscripts!: Table<GeminiTranscript, string>;
  meta!: Table<{ key: string; value: string }, string>;

  constructor() {
    super('BobbySmartKidsDB');
    this.version(1).stores({
      children: 'id, name, ageGroup, level, createdAt',
      parentSettings: 'id',
      stories: 'id, ageGroup, readingLevel, language, category, archived, createdAt',
      books: 'id, ageGroup, readingLevel, language, category, createdAt',
      readingProgress: 'id, childId, itemType, itemId, completed, favorite, lastReadAt',
      quizzes: 'id, storyId, ageGroup, difficulty, createdAt',
      quizAttempts: 'id, childId, quizId, completedAt',
      gameResults: 'id, childId, gameKey, completedAt',
      achievements: 'id, childId, achievementKey, unlockedAt',
      conversations: 'id, childId, mode, updatedAt',
      messages: 'id, conversationId, createdAt',
      uploadedFiles: 'id, name, mimeType, createdAt',
      backups: 'id, format, createdAt',
    });

    this.version(2)
      .stores({
        learningSessions: 'id, childId, date, updatedAt',
        geminiTranscripts: 'id, childId, createdAt',
      })
      .upgrade(async (tx) => {
        const settings = await tx.table('parentSettings').get('default');
        if (settings) {
          const isPbkdf2 = typeof settings.pinHash === 'string' && settings.pinHash.startsWith('pbkdf2$');
          await tx.table('parentSettings').put({
            ...settings,
            pinHash: isPbkdf2 ? settings.pinHash : '',
            pinFailedAttempts: settings.pinFailedAttempts ?? 0,
            pinLockedUntil: settings.pinLockedUntil ?? 0,
            functionCallingEnabled: settings.functionCallingEnabled ?? false,
            helplineNumber: settings.helplineNumber ?? '16000',
          });
        }
      });

    // v3: small key/value metadata store (book catalogue seed version)
    this.version(3).stores({
      meta: 'key',
    });
  }
}

export const db = new BobbyDatabase();
