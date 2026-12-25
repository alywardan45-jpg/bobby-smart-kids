import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import PwaInstallBanner from '../components/common/PwaInstallBanner';
import { BottomNav, BobbyMascot, Button, MathChallenge, Toast, TopBar, type NavItem } from '../components/ui';
import { applyServiceWorkerUpdate, registerServiceWorker } from '../pwa/register';
import { overrideScreenTimeForToday, tickLearningSession } from '../engines/screen-time';
import { useAppStore, type AppRoute } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';
import DashboardView from '../features/dashboard/DashboardView';
import LibraryView from '../features/library/LibraryView';
import StoriesView from '../features/stories/StoriesView';
import QuizzesView from '../features/quizzes/QuizzesView';
import GamesView from '../features/games/GamesView';
import BobbyLocalView from '../features/bobby/BobbyLocalView';
import VoiceAssistantView from '../features/voice-assistant/VoiceAssistantView';
import ContentManagerView from '../features/content-manager/ContentManagerView';

// Route-level code splitting: heavy, rarely-first screens load on demand.
const StyleguideView = lazy(() => import('../features/styleguide/StyleguideView'));
const ParentDashboardView = lazy(() => import('../features/parent/ParentDashboardView'));
const FavoritesView = lazy(() => import('../features/favorites/FavoritesView'));
const AchievementsView = lazy(() => import('../features/achievements/AchievementsView'));
const CurriculumView = lazy(() => import('../features/curriculum/CurriculumView'));
const AdventuresView = lazy(() => import('../features/adventures/AdventuresView'));
const EpisodesView = lazy(() => import('../features/episodes/EpisodesView'));
import WelcomeView from '../features/welcome/WelcomeView';

function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 12% 10%, var(--shelf-50) 0, transparent 42%), radial-gradient(circle at 88% 8%, var(--lav-50) 0, transparent 36%), radial-gradient(circle at 50% 96%, var(--mint-50) 0, transparent 42%), var(--bg)',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        style={{ opacity: 0.35 }}
      >
        <g className="ambient-drift-a">
          <path
            d="M120 140 Q140 110 175 120 Q200 95 235 120 Q260 122 260 145 Q260 165 235 165 L140 165 Q115 165 120 140 Z"
            fill="var(--white)"
          />
        </g>
        <g className="ambient-drift-b">
          <path
            d="M900 180 Q920 155 950 165 Q975 140 1005 165 Q1025 168 1025 186 Q1025 204 1005 204 L915 204 Q895 204 900 180 Z"
            fill="var(--white)"
          />
        </g>
        <g className="ambient-float-a">
          <polygon
            points="180,360 186,374 202,376 190,386 193,402 180,394 167,402 170,386 158,376 174,374"
            fill="var(--sun)"
          />
        </g>
        <g className="ambient-float-b">
          <polygon
            points="1030,480 1035,492 1048,493 1038,502 1041,515 1030,508 1019,515 1022,502 1012,493 1025,492"
            fill="var(--shelf-300)"
          />
        </g>
      </svg>
    </div>
  );
}

function AppShell() {
  const {
    ready,
    storageError,
    route,
    lang,
    soundMuted,
    readerOpen,
    activeChild,
    parentSettings,
    setRoute,
    setLang,
    setSoundMuted,
    init,
    showWelcome,
  } = useAppStore();
  const ar = lang === 'ar';
  const [screenTimeLocked, setScreenTimeLocked] = useState(false);
  const [unlockGateOpen, setUnlockGateOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  // PWA: register the worker, but only offer updates (never swap silently).
  useEffect(() => {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    registerServiceWorker(() => setUpdateReady(true));
  }, []);

  const retryInit = async () => {
    setRetrying(true);
    try {
      await init();
    } finally {
      setRetrying(false);
    }
  };

  useEffect(() => {
    void init();
  }, [init]);

  // Deep links used by the PWA shortcuts (and the #styleguide preview).
  // Works on a cold start: the hash is read before the first paint.
  useEffect(() => {
    const routeFromHash = (): AppRoute | undefined => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      const routes: Partial<Record<string, AppRoute>> = {
        library: 'library',
        favorites: 'favorites',
        achievements: 'achievements',
        stories: 'stories',
        // Legacy #lessons links land on the Egyptian curriculum section.
        lessons: 'curriculum',
        curriculum: 'curriculum',
        adventures: 'adventures',
        episodes: 'episodes',
        games: 'games',
        voice: 'voice',
        parent: 'parent',
        styleguide: 'styleguide',
      };
      return routes[hash];
    };
    const initial = routeFromHash();
    if (initial) setRoute(initial);
    const onHashChange = () => {
      const next = routeFromHash();
      if (next) setRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [setRoute]);

  // Move focus to main heading on route change for keyboard/screen-reader accessibility
  useEffect(() => {
    if (!ready) return;
    const h1 = mainRef.current?.querySelector('h1');
    if (h1 instanceof HTMLElement) {
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }, [route, ready]);

  // Screen-time session tracking (ticks every 15s while child uses the app)
  useEffect(() => {
    if (!ready || !activeChild || !parentSettings) return;
    const timer = setInterval(async () => {
      const sess = await tickLearningSession(activeChild.id, 15);
      const limitSec = parentSettings.dailyScreenTimeMinutes * 60;
      if (!sess.unlockedOverride && sess.elapsedSeconds >= limitSec) {
        setScreenTimeLocked(true);
      }
    }, 15_000);
    return () => clearInterval(timer);
  }, [ready, activeChild, parentSettings]);

  if (!ready) {
    return (
      <div
        className="min-h-dvh"
        style={{ backgroundColor: 'var(--bg)' }}
        aria-busy="true"
      >
        <p role="status" className="sr-only">
          جاري تجهيز مكتبة بوبي...
        </p>
        <div
          className="bobby-glass"
          style={{ height: '72px', borderRadius: '0 0 24px 24px' }}
        />
        <div
          className="mx-auto w-full"
          style={{ maxWidth: '1200px', padding: 'var(--space-5) var(--space-4)' }}
        >
          <div
            className="bobby-skeleton"
            style={{ height: '200px', borderRadius: 'var(--radius-lg)' }}
          />
          <div
            className="grid grid-cols-3"
            style={{ gap: 'var(--space-3)', marginBlockStart: 'var(--space-4)' }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bobby-skeleton"
                style={{ height: '72px', borderRadius: 'var(--radius-md)' }}
              />
            ))}
          </div>
          <div
            className="grid"
            style={{
              gap: 'var(--space-4)',
              marginBlockStart: 'var(--space-5)',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="bobby-skeleton"
                style={{ aspectRatio: '3 / 4', borderRadius: 'var(--radius-md)' }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (storageError && !activeChild) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center p-6 text-center"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      >
        <div
          className="max-w-md"
          style={{
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-6)',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--line)',
          }}
        >
          <BobbyMascot mood="sad" size={120} className="mx-auto" />
          <h1
            style={{
              marginBlockStart: 'var(--space-3)',
              fontSize: 'var(--fs-lg)',
              fontWeight: 800,
              color: 'var(--ink)',
            }}
          >
            حصلت مشكلة في تحميل المكتبة
          </h1>
          <p
            style={{
              marginBlockStart: 'var(--space-2)',
              fontSize: 'var(--fs-sm)',
              color: 'var(--ink-muted)',
            }}
          >
            {storageError}
          </p>
          <p
            style={{
              marginBlockStart: 'var(--space-1)',
              fontSize: 'var(--fs-xs)',
              color: 'var(--ink-muted)',
            }}
          >
            لو أول مرة تفتح التطبيق، اتأكد إن الاتصال بالنت شغال عشان كتب بوبي تتحمّل.
          </p>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            style={{ marginBlockStart: 'var(--space-4)' }}
            onClick={() => void retryInit()}
            disabled={retrying}
          >
            {retrying ? 'بنجرب تاني...' : 'جرّب تاني'}
          </Button>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return <WelcomeView />;
  }

  if (screenTimeLocked && route !== 'parent' && activeChild) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center p-6 text-center"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div
          className="max-w-md"
          style={{
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-6)',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--line)',
          }}
        >
          <BobbyMascot mood="sleepy" size={120} className="mx-auto" />
          <h2
            style={{
              marginBlockStart: 'var(--space-3)',
              fontSize: 'var(--fs-lg)',
              fontWeight: 800,
              color: 'var(--ink)',
            }}
          >
            {ar ? 'انتهى وقت التعلم اليومي!' : 'Daily Screen Time Reached!'}
          </h2>
          <p
            style={{
              marginBlockStart: 'var(--space-2)',
              fontSize: 'var(--fs-sm)',
              color: 'var(--ink-muted)',
            }}
          >
            {ar
              ? 'أحسنت اليوم يا بطل! حان وقت الراحة واللعب خارج الشاشة.'
              : 'Great job today! Time to rest your eyes.'}
          </p>
          <Button
            variant="primary"
            size="lg"
            style={{ marginBlockStart: 'var(--space-4)' }}
            onClick={() => setUnlockGateOpen(true)}
          >
            🔓 {ar ? 'فتح بولي الأمر' : 'Parent unlock'}
          </Button>
          <MathChallenge
            open={unlockGateOpen}
            lang={lang}
            title={ar ? 'تمديد وقت التعلم' : 'Extend screen time'}
            onSolved={() => {
              setUnlockGateOpen(false);
              void overrideScreenTimeForToday(activeChild.id).then(() => setScreenTimeLocked(false));
            }}
            onCancel={() => setUnlockGateOpen(false)}
          />
        </div>
      </div>
    );
  }

  // Library & stories first; curriculum stays available near the end.
  const desktopNavItems: NavItem[] = [
    { id: 'library', icon: '📚', labelAr: 'المكتبة', labelEn: 'Library' },
    { id: 'stories', icon: '📖', labelAr: 'القصص', labelEn: 'Stories' },
    { id: 'adventures', icon: '🗺️', labelAr: 'مغامرات بوبي', labelEn: "Bobby's Adventures" },
    { id: 'episodes', icon: '🎬', labelAr: 'حلقات بوبي', labelEn: "Bobby's Episodes" },
    { id: 'favorites', icon: '❤️', labelAr: 'مفضلتي', labelEn: 'Favorites' },
    { id: 'achievements', icon: '🏅', labelAr: 'إنجازاتي', labelEn: 'Achievements' },
    { id: 'curriculum', icon: '🏫', labelAr: 'المناهج الدراسية', labelEn: 'Curriculum' },
    { id: 'parent', icon: '👨‍👩‍👧', labelAr: 'لوحة الأهل', labelEn: 'Parents' },
  ];

  // Max 4 tabs: Library / Stories / Favorites / Parents
  const mobileNavItems: NavItem[] = [
    { id: 'library', icon: '📚', labelAr: 'المكتبة', labelEn: 'Library' },
    { id: 'stories', icon: '📖', labelAr: 'القصص', labelEn: 'Stories' },
    { id: 'favorites', icon: '❤️', labelAr: 'مفضلتي', labelEn: 'Favorites' },
    { id: 'parent', icon: '👨‍👩‍👧', labelAr: 'الأهل', labelEn: 'Parents' },
  ];

  return (
    <div className="relative min-h-dvh" style={{ color: 'var(--ink)' }}>
      <AmbientBackground />

      <div className="relative z-10 flex min-h-dvh flex-col">
        {storageError && (
          <div
            role="alert"
            className="text-center font-bold"
            style={{
              backgroundColor: 'var(--heart)',
              color: 'var(--ink)',
              padding: 'var(--space-2) var(--space-4)',
              fontSize: 'var(--fs-xs)',
            }}
          >
            {storageError}
          </div>
        )}

        {!readerOpen && (
          <TopBar
            route={route}
            lang={lang}
            activeChild={activeChild}
            soundOn={!soundMuted}
            navItems={desktopNavItems}
            onNavigate={setRoute}
            onToggleLang={setLang}
            onToggleSound={() => {
              const nextMuted = !soundMuted;
              setSoundMuted(nextMuted);
              if (!nextMuted) playClickSound();
            }}
          />
        )}

        <main
          ref={mainRef}
          className="mx-auto w-full flex-1"
          style={{
            maxWidth: '1200px',
            paddingInline: readerOpen ? '0' : 'var(--space-4)',
            paddingBlockStart: readerOpen ? '0' : 'var(--space-5)',
            paddingBlockEnd: readerOpen
              ? '0'
              : 'calc(68px + env(safe-area-inset-bottom) + var(--space-5))',
          }}
        >
          <Suspense
            fallback={
              <div
                className="flex flex-col items-center justify-center gap-3"
                style={{ minHeight: '40dvh', color: 'var(--ink)' }}
                role="status"
                aria-live="polite"
              >
                <BobbyMascot mood="reading" size={96} />
                <p style={{ fontWeight: 800, fontSize: 'var(--fs-sm)' }}>
                  {ar ? 'بوبي بيجهّز الصفحة...' : 'Bobby is getting the page ready...'}
                </p>
              </div>
            }
          >
            <div key={route} className="bobby-screen-enter">
              {route === 'dashboard' && <DashboardView />}
              {route === 'library' && <LibraryView />}
              {route === 'favorites' && <FavoritesView />}
              {route === 'achievements' && <AchievementsView />}
              {route === 'stories' && <StoriesView />}
              {route === 'curriculum' && <CurriculumView />}
              {route === 'adventures' && <AdventuresView />}
              {route === 'episodes' && <EpisodesView />}
              {route === 'quizzes' && <QuizzesView />}
              {route === 'games' && <GamesView />}
              {route === 'bobby' && <BobbyLocalView />}
              {route === 'voice' && <VoiceAssistantView />}
              {route === 'parent' && <ParentDashboardView />}
              {route === 'content' && <ContentManagerView />}
              {route === 'styleguide' && <StyleguideView />}
            </div>
          </Suspense>
        </main>

        {!readerOpen && (
          <BottomNav
            route={route}
            lang={lang}
            items={mobileNavItems}
            onNavigate={setRoute}
          />
        )}

        <PwaInstallBanner />

        <Toast
          open={updateReady}
          duration={0}
          message={ar ? 'فيه تحديث جديد جاهز للتثبيت' : 'A new update is ready'}
          action={{
            label: ar ? 'تحديث' : 'Update',
            onClick: applyServiceWorkerUpdate,
          }}
        />
      </div>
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
