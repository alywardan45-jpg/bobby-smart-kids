export type Role = 'PARENT' | 'ADMIN' | 'SUPER_ADMIN' | 'CONTENT_MANAGER' | 'MODERATOR' | 'CHILD';
export type Language = 'ar' | 'en';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  childId: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: AuthUser;
}

export interface ChildProfile {
  id: string;
  displayName: string;
  dateOfBirth: string;
  age: number;
  preferredLanguage: Language;
  avatarEmoji: string;
  readingLevel: number;
  learningLevel: number;
  interests: string[];
  favoriteSubjects: string[];
  dailyUsageLimitMinutes: number;
  xpPoints: number;
  level: number;
}

export interface Story {
  id: string;
  title: string;
  description: string;
  coverEmoji: string;
  language: Language;
  ageMin: number;
  ageMax: number;
  readingLevel: number;
  category: string;
  moralLesson: string;
  estimatedMinutes: number;
}

export interface StoryPart { heading: string; text: string }

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverEmoji: string;
  category: string;
  ageMin: number;
  ageMax: number;
  readingLevel: number;
  language: Language;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QuizSummary {
  id: string;
  title: string;
  topic: string;
  language: Language;
  difficulty: number;
  questionCount: number;
}

export interface QuizPlayableQuestion {
  id: string;
  text: string;
  type?: string;
  mediaUrl?: string | null;
  mediaEmoji?: string | null;
  options: string[];
}

export type GameKey =
  | 'memory-match'
  | 'word-builder'
  | 'math-challenge'
  | 'alphabet-game'
  | 'shape-recognition'
  | 'animal-recognition'
  | 'vocabulary-builder'
  | 'word-matching'
  | 'spelling-game'
  | 'puzzle-game'
  | 'reading-challenge';

export type AssistantIntent =
  | 'greeting' | 'feeling' | 'story' | 'book' | 'recommend' | 'quiz' | 'game'
  | 'math_solve' | 'math_practice' | 'explain' | 'word_meaning' | 'joke' | 'help' | 'general';

/** An action Bobby can offer the child (open content, play, or send a follow-up prompt). */
export interface AssistantAction {
  type: 'OPEN_STORY' | 'OPEN_BOOK' | 'OPEN_QUIZ' | 'PLAY_GAME' | 'PROMPT' | 'GENERATE_STORY';
  labelAr: string;
  labelEn: string;
  storyId?: string;
  bookId?: string;
  quizId?: string;
  gameKey?: string;
  prompt?: string;
}

export interface AssistantChatResponse {
  conversationId: string;
  reply: string;
  isMock: boolean;
  provider: string;
  model: string;
  moderated?: boolean;
  intent?: AssistantIntent;
  emotion?: string;
  actions?: AssistantAction[];
  suggestions?: string[];
  remembered?: { likes: string[]; dislikes: string[] };
}

export interface GameInfo {
  id: string;
  key: GameKey;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
}
