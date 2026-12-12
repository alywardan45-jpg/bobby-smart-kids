import { BUILTIN_GEMINI_API_KEY } from '../config/gemini';
import { create } from 'zustand';
import { db } from '../database/db';
import { ensureSeeded } from '../database/seed';
import { DEFAULT_TOKEN_BROKER_URL } from '../integrations/gemini-live/client';
import { requestPersistentStorage } from '../storage/file-storage';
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
  storageError: string;
  route: AppRoute;
  lang: Lang;
  activeChild: ChildProfile | null;
  parentSettings: ParentSettings | null;
  geminiApiKey: string; // Optional manual BYOK fallback, memory-only
  tokenBrokerUrl: string;
  selectedStoryId: string | null;
  selectedQuizId: string | null;

  init: () => Promise<void>;
  setRoute: (route: AppRoute) => void;
  setLang: (lang: Lang) => void;
  setActiveChild: (child: ChildProfile) => void;
  refreshChild: () => Promise<void>;
  setGeminiApiKey: (key: string) => void;
  setTokenBrokerUrl: (url: string) => void;
  openStory: (storyId: string) => void;
  openQuiz: (quizId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  storageError: '',
  route: 'dashboard',
  lang: 'ar',
  activeChild: null,
  parentSettings: null,
  geminiApiKey: BUILTIN_GEMINI_API_KEY, // build-time key for static hosting; parent can override in-memory from the PIN-gated dashboard
  tokenBrokerUrl: DEFAULT_TOKEN_BROKER_URL,
  selectedStoryId: null,
  selectedQuizId: null,

  init: async () => {
    try {
      await ensureSeeded();
      void requestPersistentStorage();
      const children = await db.children.toArray();
      const settings = await db.parentSettings.get('default');
      const activeChild = children[0] ?? null;
      const lang = activeChild?.preferredLang ?? 'ar';
      if (typeof document !== 'undefined') {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      }
      set({ ready: true, storageError: '', activeChild, parentSettings: settings ?? null, lang });
    } catch {
      set({
        ready: true,
        storageError: 'تعذر الوصول إلى التخزين المحلي (IndexedDB). يرجى التأكد من عدم امتلاء المساحة أو استخدام التصفح العادي.',
      });
    }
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
  setTokenBrokerUrl: (tokenBrokerUrl) => set({ tokenBrokerUrl }),

  openStory: (storyId) => set({ selectedStoryId: storyId, route: 'stories' }),
  openQuiz: (quizId) => set({ selectedQuizId: quizId, route: 'quizzes' }),
}));
