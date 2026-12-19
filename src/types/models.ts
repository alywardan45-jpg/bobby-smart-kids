export type Lang = 'ar' | 'en';
export type AgeGroup = '4-6' | '7-9' | '10-12';
export type ReadingLevel = 'beginner' | 'intermediate' | 'advanced';

export interface ChildProfile {
  id: string;
  name: string;
  avatar: string;
  ageGroup: AgeGroup;
  readingLevel: ReadingLevel;
  preferredLang: Lang;
  interests: string[];
  points: number;
  level: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyGoalMinutes: number;
  createdAt: number;
}

export interface ParentSettings {
  id: 'default';
  pinHash: string; // PBKDF2 salted hash; empty until parent sets a 4-6 digit PIN
  pinFailedAttempts: number;
  pinLockedUntil: number;
  dailyScreenTimeMinutes: number;
  geminiVoiceEnabled: boolean;
  geminiConsentGiven: boolean;
  geminiModel: string;
  geminiVoice?: string; // prebuilt HD voice name (Aoede, Kore, Puck, Zephyr, …)
  geminiMaxSessionMinutes: number;
  functionCallingEnabled: boolean;
  helplineNumber: string;
  updatedAt: number;
}

export interface LearningSession {
  id: string; // `${childId}_${YYYY-MM-DD}`
  childId: string;
  date: string;
  elapsedSeconds: number;
  unlockedOverride?: boolean;
  updatedAt: number;
}

export interface GeminiTranscript {
  id: string;
  childId: string;
  role: 'user' | 'bobby';
  text: string;
  createdAt: number;
}

export interface StoryPage {
  id: string;
  pageNumber: number;
  textAr: string;
  textEn: string;
  illustrationEmoji?: string;
  illustrationAssetId?: string;
  audioUrl?: string;
  audioAssetId?: string;
}

export interface StoryChapter {
  id: string;
  titleAr: string;
  titleEn: string;
  pages: StoryPage[];
}

export interface Story {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  coverEmoji: string;
  coverImage?: string;
  coverAssetId?: string;
  ageGroup: AgeGroup;
  readingLevel: ReadingLevel;
  language: Lang | 'both';
  category: string;
  tags: string[];
  chapters: StoryChapter[];
  quizId?: string;
  rewardPoints: number;
  archived?: boolean;
  /** Bumped when the story text changes, so installed apps refresh it safely. */
  contentVersion?: number;
  createdAt: number;
}

export interface Book {
  id: string;
  titleAr: string;
  titleEn: string;
  author: string;
  descriptionAr: string;
  descriptionEn: string;
  coverEmoji: string;
  coverImage?: string;
  coverAssetId?: string;
  ageGroup: AgeGroup;
  readingLevel: ReadingLevel;
  language: Lang | 'both';
  category: string;
  pagesCount: number;
  contentAr: string[];
  contentEn: string[];
  createdAt: number;
}

export interface ReadingProgress {
  id: string; // `${childId}_${itemType}_${itemId}`
  childId: string;
  itemType: 'story' | 'book';
  itemId: string;
  currentChapterIndex: number;
  currentPageIndex: number;
  completed: boolean;
  favorite: boolean;
  lastReadAt: number;
}

export type QuestionType = 'mcq' | 'true_false' | 'fill_blank';

export interface Question {
  id: string;
  type: QuestionType;
  promptAr: string;
  promptEn: string;
  optionsAr?: string[];
  optionsEn?: string[];
  correctAnswer: string;
  explanationAr: string;
  explanationEn: string;
  skill: string;
  /** Reflection question: every option is accepted and counts as correct. */
  acceptAny?: boolean;
  /** Friendly feedback per option (keyed by the option text) for acceptAny questions. */
  optionCommentsAr?: Record<string, string>;
  optionCommentsEn?: Record<string, string>;
}

export interface Quiz {
  id: string;
  titleAr: string;
  titleEn: string;
  storyId?: string;
  ageGroup: AgeGroup;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: Question[];
  rewardPoints: number;
  /** Bumped when the quiz content changes, so installed apps refresh it safely. */
  contentVersion?: number;
  createdAt: number;
}

export interface QuizAttempt {
  id: string;
  childId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  answers: Record<string, string>;
  pointsAwarded: number;
  completedAt: number;
}

export interface GameResult {
  id: string;
  childId: string;
  gameKey: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  pointsAwarded: number;
  durationSeconds: number;
  completedAt: number;
}

export interface ChildAchievement {
  id: string; // `${childId}_${achievementKey}`
  childId: string;
  achievementKey: string;
  titleAr: string;
  titleEn: string;
  icon: string;
  unlockedAt: number;
}

export interface LocalConversation {
  id: string;
  childId: string;
  title: string;
  mode: 'local' | 'gemini-voice';
  createdAt: number;
  updatedAt: number;
}

export interface LocalMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'bobby';
  text: string;
  createdAt: number;
}

export interface UploadedFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: number;
}

export interface BackupRecord {
  id: string;
  format: 'json' | 'zip';
  sizeBytes: number;
  createdAt: number;
}
