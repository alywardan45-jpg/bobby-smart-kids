import { useEffect, useState } from 'react';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import PwaInstallBanner from '../components/common/PwaInstallBanner';
import { useAppStore, type AppRoute } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';
import DashboardView from '../features/dashboard/DashboardView';
import LibraryView from '../features/library/LibraryView';
import StoriesView from '../features/stories/StoriesView';
import QuizzesView from '../features/quizzes/QuizzesView';
import GamesView from '../features/games/GamesView';
import BobbyLocalView from '../features/bobby/BobbyLocalView';
import GeminiVoiceView from '../features/gemini-voice/GeminiVoiceView';
import ParentDashboardView from '../features/parent/ParentDashboardView';
import ContentManagerView from '../features/content-manager/ContentManagerView';

function AppShell() {
  const { ready, route, lang, activeChild, setRoute, setLang, init } = useAppStore();
  const ar = lang === 'ar';
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  useEffect(() => {
    void init();
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [init]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8F2]">
        <div className="text-center">
          <img src="./assets/icons/bobby-owl.svg" alt="Bobby" className="mx-auto h-16 w-16 animate-bounce" />
          <p className="mt-3 font-bold text-slate-700">جاري تجهيز مكتبة بوبي...</p>
        </div>
      </div>
    );
  }

  const navItems: { id: AppRoute; icon: string; labelAr: string; labelEn: string }[] = [
    { id: 'dashboard', icon: '🏠', labelAr: 'الرئيسية', labelEn: 'Home' },
    { id: 'library', icon: '📚', labelAr: 'المكتبة', labelEn: 'Library' },
    { id: 'stories', icon: '📖', labelAr: 'القصص', labelEn: 'Stories' },
    { id: 'quizzes', icon: '❓', labelAr: 'الاختبارات', labelEn: 'Quizzes' },
    { id: 'games', icon: '🎮', labelAr: 'الألعاب', labelEn: 'Games' },
    { id: 'bobby', icon: '💬', labelAr: 'بوبي المحلي', labelEn: 'Bobby Local' },
    { id: 'voice', icon: '🎙️', labelAr: 'المساعد الصوتي', labelEn: 'Voice AI' },
    { id: 'parent', icon: '👨‍👩‍👧', labelAr: 'ولي الأمر', labelEn: 'Parent' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF8F2] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setRoute('dashboard');
            }}
            className="flex items-center gap-2 text-lg font-black text-orange-600"
          >
            <img src="./assets/icons/bobby-owl.svg" alt="" className="h-9 w-9 rounded-xl shadow-sm" />
            <span>{ar ? 'مكتبة بوبي الذكية' : 'Bobby Smart Kids'}</span>
          </button>

          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setRoute(item.id);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  route === item.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-orange-50'
                }`}
              >
                {item.icon} {ar ? item.labelAr : item.labelEn}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {activeChild && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800">
                ⭐ {activeChild.points} | L{activeChild.level}
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}
              title={isOnline ? 'Online' : 'Offline Mode'}
            >
              {isOnline ? (ar ? 'متصل' : 'Online') : ar ? 'أوفلاين' : 'Offline'}
            </span>
            <button
              type="button"
              onClick={() => setLang(ar ? 'en' : 'ar')}
              className="rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {ar ? 'EN' : 'عربي'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {route === 'dashboard' && <DashboardView />}
        {route === 'library' && <LibraryView />}
        {route === 'stories' && <StoriesView />}
        {route === 'quizzes' && <QuizzesView />}
        {route === 'games' && <GamesView />}
        {route === 'bobby' && <BobbyLocalView />}
        {route === 'voice' && <GeminiVoiceView />}
        {route === 'parent' && <ParentDashboardView />}
        {route === 'content' && <ContentManagerView />}
      </main>
      <PwaInstallBanner />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
