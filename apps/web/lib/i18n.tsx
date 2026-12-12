'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';

export type Lang = 'ar' | 'en';

const dict: Record<Lang, Record<string, string>> = {
  ar: {
    appName: 'بوبي — أطفال أذكياء',
    welcome: 'أهلًا بك، أنا بوبي البومة الحكيمة 🦉',
    tagline: 'قصص وكتب وألعاب وأسئلة ممتعة، بأمان وبإشراف الأهل',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب الأهل',
    logout: 'تسجيل الخروج',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    name: 'الاسم',
    createAccount: 'إنشاء الحساب',
    noAccount: 'ليس لديك حساب؟',
    haveAccount: 'لديك حساب بالفعل؟',
    parentDashboard: 'لوحة الأهل',
    addChild: 'إضافة طفل',
    childName: 'اسم الطفل',
    birthDate: 'تاريخ الميلاد',
    interests: 'الاهتمامات (افصل بفاصلة)',
    dailyLimit: 'الحد اليومي (دقائق)',
    selectChild: 'ابدأ باسم الطفل',
    home: 'الرئيسية',
    stories: 'القصص',
    books: 'الكتب',
    chat: 'تحدث مع بوبي',
    quizzes: 'الاختبارات',
    games: 'الألعاب التعليمية',
    progress: 'تقدّمي',
    rewards: 'جوائزي',
    settings: 'الإعدادات',
    admin: 'الإدارة',
    search: 'ابحث…',
    all: 'الكل',
    listen: 'استمع',
    next: 'التالي',
    back: 'رجوع',
    finish: 'إنهاء',
    age: 'العمر',
    level: 'المستوى',
    xp: 'نقطة خبرة',
    loading: 'جارٍ التحميل…',
    empty: 'لا توجد عناصر بعد.',
    error: 'حدث خطأ. حاول مرة أخرى.',
    play: 'العب الآن',
    start: 'ابدأ',
    submit: 'إرسال الإجابات',
    score: 'النتيجة',
    correct: 'إجابة صحيحة 🎉',
    wrong: 'حاول مرة أخرى، أنت تستطيع 💪',
    send: 'إرسال إلى بوبي',
    typeMessage: 'اكتب سؤالك هنا…',
    favorites: 'المفضلة',
    saveProgress: 'حفظ التقدم',
    switchChild: 'تبديل الطفل',
    parentSettings: 'إعدادات الأهل',
    safety: 'السلامة والخصوصية',
    demoAccounts: 'حسابات تجريبية للعرض المحلي (موثقة في README)',
    footerIntro: 'مساحة آمنة للقصص والاكتشاف والتعلّم، يكبر فيها فضول الصغار بإشراف الأهل.',
    footerExplore: 'اكتشف وتعلّم',
    footerFamily: 'للأهل والعائلة',
    footerStart: 'ابدأوا رحلة بوبي',
    footerRights: 'صُنع بحب للعقول الفضولية',
    footerTop: 'العودة للأعلى',
    footerSafetyNote: 'تجربة التعلّم مصممة لتكون ممتعة وتحت إشراف الأهل.'
  },
  en: {
    appName: 'Bobby Smart Kids',
    welcome: 'Hello, I am Bobby the wise owl 🦉',
    tagline: 'Stories, books, games and fun questions — safe, with parent supervision',
    login: 'Log in',
    register: 'Create parent account',
    logout: 'Log out',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    createAccount: 'Create account',
    noAccount: 'No account yet?',
    haveAccount: 'Already have an account?',
    parentDashboard: 'Parent dashboard',
    addChild: 'Add child',
    childName: 'Child name',
    birthDate: 'Date of birth',
    interests: 'Interests (comma separated)',
    dailyLimit: 'Daily limit (minutes)',
    selectChild: 'Start as child',
    home: 'Home',
    stories: 'Stories',
    books: 'Books',
    chat: 'Talk to Bobby',
    quizzes: 'Quizzes',
    games: 'Educational games',
    progress: 'My progress',
    rewards: 'My rewards',
    settings: 'Settings',
    admin: 'Admin',
    search: 'Search…',
    all: 'All',
    listen: 'Listen',
    next: 'Next',
    back: 'Back',
    finish: 'Finish',
    age: 'Age',
    level: 'Level',
    xp: 'XP points',
    loading: 'Loading…',
    empty: 'Nothing here yet.',
    error: 'Something went wrong. Please try again.',
    play: 'Play now',
    start: 'Start',
    submit: 'Submit answers',
    score: 'Score',
    correct: 'Correct answer 🎉',
    wrong: 'Try again, you can do it 💪',
    send: 'Send to Bobby',
    typeMessage: 'Type your question…',
    favorites: 'Favorites',
    saveProgress: 'Save progress',
    switchChild: 'Switch child',
    parentSettings: 'Parent settings',
    safety: 'Safety & privacy',
    demoAccounts: 'Local demo accounts (documented in README)',
    footerIntro: 'A safe space for stories, discovery and learning — where little minds grow curious with parents by their side.',
    footerExplore: 'Explore & learn',
    footerFamily: 'For families',
    footerStart: 'Start Bobby’s journey',
    footerRights: 'Made with care for curious minds',
    footerTop: 'Back to top',
    footerSafetyNote: 'A playful learning experience designed with parent supervision in mind.'
  },
};

interface LangCtx { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; dir: 'rtl' | 'ltr' }
const Ctx = createContext<LangCtx>({ lang: 'ar', setLang: () => {}, t: (k) => k, dir: 'rtl' });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');
  useEffect(() => {
    const saved = (typeof window !== 'undefined' && localStorage.getItem('bobby-lang')) as Lang | null;
    if (saved === 'ar' || saved === 'en') setLangState(saved);
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bobby-lang', l);
      document.documentElement.lang = l;
      document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const t = useCallback((k: string) => dict[lang][k] ?? dict.ar[k] ?? k, [lang]);
  return <Ctx.Provider value={{ lang, setLang, t, dir: lang === 'ar' ? 'rtl' : 'ltr' }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
