import { BUILTIN_GEMINI_API_KEY } from '../config/gemini';
import { create } from 'zustand';
import { db } from '../database/db';
import { ensureSeeded } from '../database/seed';
import { DEFAULT_TOKEN_BROKER_URL } from '../integrations/gemini-live/client';
import { requestPersistentStorage } from '../storage/file-storage';
import { getSoundMuted, setSoundMuted as persistSoundMuted } from '../utils/sound';
import type { AgeGroup, ChildProfile, Lang, ParentSettings } from '../types/models';

export type ReaderMode = 'light' | 'warm' | 'night';

export type SpeechRate = 0.7 | 1 | 1.3;

export interface SpeechPref {
  voiceURI: string | null;
  rate: SpeechRate;
}

const AUTO_READ_KEY = 'bobby.autoRead';
const getAutoRead = (): boolean => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(AUTO_READ_KEY) === '1';
  } catch {
    return false;
  }
};

const WORD_MODE_KEY = 'bobby.wordMode';
const getWordMode = (): boolean => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(WORD_MODE_KEY) === '1';
  } catch {
    return false;
  }
};

const SPEECH_PREFS_KEY = 'bobby.speechPrefs';
const DEFAULT_SPEECH_PREFS: Record<Lang, SpeechPref> = {
  ar: { voiceURI: null, rate: 1 },
  en: { voiceURI: null, rate: 1 },
};

const getSpeechPrefs = (): Record<Lang, SpeechPref> => {
  try {
    const raw = localStorage.getItem(SPEECH_PREFS_KEY);
    if (!raw) return DEFAULT_SPEECH_PREFS;
    const parsed = JSON.parse(raw) as Partial<Record<Lang, Partial<SpeechPref>>>;
    return {
      ar: { ...DEFAULT_SPEECH_PREFS.ar, ...parsed.ar },
      en: { ...DEFAULT_SPEECH_PREFS.en, ...parsed.en },
    };
  } catch {
    return DEFAULT_SPEECH_PREFS;
  }
};

const persistSpeechPrefs = (prefs: Record<Lang, SpeechPref>): void => {
  try {
    localStorage.setItem(SPEECH_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* private mode: keep it in memory only */
  }
};

export type AppRoute =
  | 'dashboard'
  | 'library'
  | 'favorites'
  | 'achievements'
  | 'stories'
  | 'quizzes'
  | 'games'
  | 'bobby'
  | 'voice'
  | 'parent'
  | 'content'
  | 'styleguide';

export type AppTheme = 'light' | 'night';

const APP_THEME_KEY = 'bobby.appTheme';
const getAppTheme = (): AppTheme => {
  try {
    return localStorage.getItem(APP_THEME_KEY) === 'night' ? 'night' : 'light';
  } catch {
    return 'light';
  }
};

interface AppState {
  ready: boolean;
  storageError: string;
  route: AppRoute;
  lang: Lang;
  appTheme: AppTheme;
  showWelcome: boolean;
  readerMode: ReaderMode;
  fontScale: number;
  soundMuted: boolean;
  autoRead: boolean;
  /** Keyboard word navigation in the reader (words become focusable buttons). */
  wordMode: boolean;
  speechPrefs: Record<Lang, SpeechPref>;
  readerOpen: boolean;
  activeChild: ChildProfile | null;
  parentSettings: ParentSettings | null;
  geminiApiKey: string; // Optional manual BYOK fallback, memory-only
  tokenBrokerUrl: string;
  selectedStoryId: string | null;
  selectedQuizId: string | null;

  init: () => Promise<void>;
  setRoute: (route: AppRoute) => void;
  setLang: (lang: Lang) => void;
  setAppTheme: (theme: AppTheme) => void;
  setShowWelcome: (show: boolean) => void;
  setReaderMode: (mode: ReaderMode) => void;
  setFontScale: (scale: number) => void;
  setSoundMuted: (muted: boolean) => void;
  setAutoRead: (enabled: boolean) => void;
  setWordMode: (enabled: boolean) => void;
  setSpeechRate: (lang: Lang, rate: SpeechRate) => void;
  setSpeechVoice: (lang: Lang, voiceURI: string | null) => void;
  setReaderOpen: (open: boolean) => void;
  setActiveChild: (child: ChildProfile) => void;
  refreshChild: () => Promise<void>;
  setGeminiApiKey: (key: string) => void;
  setTokenBrokerUrl: (url: string) => void;
  openStory: (storyId: string) => void;
  openQuiz: (quizId: string) => void;
}

const syncAgeTheme = (age: AgeGroup | undefined) => {
  if (typeof document !== 'undefined' && age) {
    document.documentElement.dataset.age = age;
  }
};

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  storageError: '',
  route: 'dashboard',
  lang: 'ar',
  appTheme: getAppTheme(),
  showWelcome: false,
  readerMode: 'light',
  fontScale: 1,
  soundMuted: getSoundMuted(),
  autoRead: getAutoRead(),
  wordMode: getWordMode(),
  speechPrefs: getSpeechPrefs(),
  readerOpen: false,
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
      const theme = get().appTheme;
      // First-run welcome: only for installs without any user data.
      let showWelcome = false;
      const welcomeSeen = await db.meta.get('welcomeSeen');
      if (welcomeSeen?.value !== '1') {
        const hasUserData =
          children.length > 1 ||
          (await db.readingProgress.count()) > 0 ||
          (await db.quizAttempts.count()) > 0 ||
          (await db.gameResults.count()) > 0 ||
          (await db.achievements.count()) > 0;
        if (hasUserData) {
          // Existing family: never show onboarding, keep every byte of progress.
          await db.meta.put({ key: 'welcomeSeen', value: '1' });
        } else {
          showWelcome = true;
        }
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.dataset.reader = get().readerMode;
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.setProperty('--font-scale', String(get().fontScale));
        syncAgeTheme(activeChild?.ageGroup ?? '4-6');
      }
      set({ ready: true, storageError: '', activeChild, parentSettings: settings ?? null, lang, showWelcome });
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

  setAppTheme: (appTheme) => {
    try {
      localStorage.setItem(APP_THEME_KEY, appTheme);
    } catch {
      /* private mode: keep it in memory only */
    }
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = appTheme;
    }
    set({ appTheme });
  },

  setShowWelcome: (showWelcome) => set({ showWelcome }),

  setReaderMode: (readerMode) => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.reader = readerMode;
    }
    set({ readerMode });
  },

  setFontScale: (fontScale) => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--font-scale', String(fontScale));
    }
    set({ fontScale });
  },

  setSoundMuted: (soundMuted) => {
    persistSoundMuted(soundMuted);
    set({ soundMuted });
  },

  setAutoRead: (autoRead) => {
    try {
      localStorage.setItem(AUTO_READ_KEY, autoRead ? '1' : '0');
    } catch {
      /* private mode: keep it in memory only */
    }
    set({ autoRead });
  },

  setWordMode: (wordMode) => {
    try {
      localStorage.setItem(WORD_MODE_KEY, wordMode ? '1' : '0');
    } catch {
      /* private mode: keep it in memory only */
    }
    set({ wordMode });
  },

  setSpeechRate: (lang, rate) => {
    const speechPrefs = { ...get().speechPrefs, [lang]: { ...get().speechPrefs[lang], rate } };
    persistSpeechPrefs(speechPrefs);
    set({ speechPrefs });
  },

  setSpeechVoice: (lang, voiceURI) => {
    const speechPrefs = { ...get().speechPrefs, [lang]: { ...get().speechPrefs[lang], voiceURI } };
    persistSpeechPrefs(speechPrefs);
    set({ speechPrefs });
  },

  setReaderOpen: (readerOpen) => set({ readerOpen }),

  setActiveChild: (child) => {
    syncAgeTheme(child.ageGroup);
    set({ activeChild: child });
  },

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
