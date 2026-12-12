import { create } from 'zustand';
import { db } from '../database/db';
import { ensureSeeded } from '../database/seed';
import type { ChildProfile, Lang, ParentSettings } from '../types/models';

export type AppRoute =
  | 'dashboard'
  | 'library'
  | 'stories'
  | 'quizzes'
  | 'games'
  | 'bobby'
  | 'voice'
  | 'parent'
  | 'content';

interface AppState {
  ready: boolean;
  route: AppRoute;
  lang: Lang;
  activeChild: ChildProfile | null;
  parentSettings: ParentSettings | null;
  geminiApiKey: string; // In-memory only (BYOK)
  selectedStoryId: string | null;
  selectedQuizId: string | null;

  init: () => Promise<void>;
  setRoute: (route: AppRoute) => void;
  setLang: (lang: Lang) => void;
  setActiveChild: (child: ChildProfile) => void;
  refreshChild: () => Promise<void>;
  setGeminiApiKey: (key: string) => void;
  openStory: (storyId: string) => void;
  openQuiz: (quizId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  route: 'dashboard',
  lang: 'ar',
  activeChild: null,
  parentSettings: null,
  geminiApiKey: '',
  selectedStoryId: null,
  selectedQuizId: null,

  init: async () => {
    await ensureSeeded();
    const children = await db.children.toArray();
    const settings = await db.parentSettings.get('default');
    const activeChild = children[0] ?? null;
    const lang = activeChild?.preferredLang ?? 'ar';
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
    set({ ready: true, activeChild, parentSettings: settings ?? null, lang });
  },

  setRoute: (route) => set({ route }),

  setLang: (lang) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
    set({ lang });
  },

  setActiveChild: (child) => set({ activeChild: child }),

  refreshChild: async () => {
    const current = get().activeChild;
    if (!current) return;
    const updated = await db.children.get(current.id);
    if (updated) set({ activeChild: updated });
  },

  setGeminiApiKey: (geminiApiKey) => set({ geminiApiKey }),

  openStory: (storyId) => set({ selectedStoryId: storyId, route: 'stories' }),
  openQuiz: (quizId) => set({ selectedQuizId: quizId, route: 'quizzes' }),
}));
