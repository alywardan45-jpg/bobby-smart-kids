import { useEffect, useMemo, useState } from 'react';
import { BobbyMascot, Toast } from '../../components/ui';
import { BobbyGuide } from '../bobby-character/BobbyGuide';
import { db } from '../../database/db';
import { localizeDigits } from '../../utils/digits';
import { computeStreak, dailyGoalProgress, localDayKey } from '../../utils/localDate';
import { MYSTERY_STORY_ID, MYSTERY_UNLOCK_COUNT, countCompletedStories, getDailyTeaser, isMysteryUnlocked } from '../../engines/teasers';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';
import type { Book, ChildAchievement, Story } from '../../types/models';

export default function DashboardView() {
  const { lang, activeChild, setRoute, openStory } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [achievements, setAchievements] = useState<ChildAchievement[]>([]);
  const [mysteryUnlocked, setMysteryUnlocked] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [todaySeconds, setTodaySeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [goalToast, setGoalToast] = useState(false);
  const [continueStory, setContinueStory] = useState<{ story: Story; page: number } | null>(null);
  const teaser = useMemo(() => getDailyTeaser(), []);

  useEffect(() => {
    db.stories.toArray().then(async (all) => {
      setStories(all);
      if (activeChild) {
        const progress = await db.readingProgress.where('childId').equals(activeChild.id).toArray();
        const latest = progress
          .filter((r) => r.itemType === 'story' && !r.completed)
          .sort((a, b) => b.lastReadAt - a.lastReadAt)[0];
        const story = latest ? all.find((st) => st.id === latest.itemId) : undefined;
        setContinueStory(story && latest ? { story, page: latest.currentPageIndex + 1 } : null);
      }
    });
    db.books.toArray().then(setBooks);
    if (activeChild) {
      db.achievements.where('childId').equals(activeChild.id).toArray().then(setAchievements);
      void countCompletedStories(activeChild.id).then(setCompletedCount);
      void isMysteryUnlocked(activeChild.id).then(setMysteryUnlocked);
    }
  }, [activeChild]);

  // Daily goal: minutes learned today (local day) against the child's goal.
  useEffect(() => {
    if (!activeChild) return;
    let cancelled = false;
    const load = async () => {
      const [sessions, attempts, progress] = await Promise.all([
        db.learningSessions.where('childId').equals(activeChild.id).toArray(),
        db.quizAttempts.where('childId').equals(activeChild.id).toArray(),
        db.readingProgress.where('childId').equals(activeChild.id).toArray(),
      ]);
      if (cancelled) return;
      const today = localDayKey();
      const seconds = sessions
        .filter((session) => localDayKey(session.updatedAt) === today)
        .reduce((sum, session) => sum + Math.max(0, session.elapsedSeconds), 0);
      setTodaySeconds(seconds);
      setStreak(
        computeStreak(
          new Set([
            ...sessions.map((session) => localDayKey(session.updatedAt)),
            ...attempts.map((attempt) => localDayKey(attempt.completedAt)),
            ...progress.map((row) => localDayKey(row.lastReadAt)),
          ]),
        ),
      );
      const goal = activeChild.dailyGoalMinutes ?? 20;
      const reached = Math.floor(seconds / 60) >= goal;
      const key = `bobby.goalCelebrated:${activeChild.id}:${today}`;
      try {
        if (reached && localStorage.getItem(key) !== '1') {
          localStorage.setItem(key, '1');
          setGoalToast(true);
        }
      } catch {
        /* private mode: celebrate without remembering */
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeChild]);

  // Story of the Day — deterministic per calendar day so all siblings see the same pick
  const storyOfTheDay = useMemo(() => {
    if (stories.length === 0) return null;
    const dayIndex = Math.floor(Date.now() / 86_400_000);
    return stories[dayIndex % stories.length];
  }, [stories]);

  const restStories = stories
    .filter((s) => s.id !== storyOfTheDay?.id)
    .sort((a, b) => Number(Boolean(b.coverImage)) - Number(Boolean(a.coverImage)))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Banner matching visual showcase */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-amber-200 via-amber-100 to-sky-200 p-6 shadow-md sm:p-8">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 right-1/3 h-44 w-44 rounded-full bg-sky-300/30 blur-2xl" />
        <div className="pointer-events-none absolute right-6 top-6 h-16 w-16 rounded-full bg-orange-300/40 blur-xl" />
        <div className="relative flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <BobbyMascot mood="happy" size={88} className="shrink-0 animate-float" />
            <div>
              <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
                {ar ? `أهلًا بيك في مكتبة بوبي يا ${activeChild?.name ?? 'بطل'}! 📚` : `Welcome to Bobby's Library, ${activeChild?.name ?? 'Hero'}! 📚`}
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {ar ? 'مكتبة الأطفال الذكية — قصص مصورة تُقرأ بصوت بوبي، وكتب لكل عمر، ومغامرات وألعاب!' : "The smart kids' library — illustrated stories read aloud by Bobby, books for every age, adventures & games!"}
              </p>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setRoute('stories');
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-extrabold text-slate-900 shadow transition hover:scale-105"
              >
                <span>{ar ? 'ابدأ القراءة الآن' : 'Start Reading'}</span>
                <span>{ar ? '←' : '→'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setRoute('library');
                }}
                className="mt-4 ms-2 inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2 text-sm font-extrabold text-white shadow transition hover:scale-105"
              >
                <span>📚 {ar ? 'تصفح المكتبة' : 'Browse the Library'}</span>
              </button>
            </div>
          </div>

          <div className="flex shrink-0 gap-3">
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center shadow-sm backdrop-blur">
              <div className="text-xs font-bold text-slate-500">{ar ? 'المستوى' : 'Level'}</div>
              <div className="text-2xl font-black text-purple-600">{activeChild?.level ?? 1}</div>
            </div>
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center shadow-sm backdrop-blur">
              <div className="text-xs font-bold text-slate-500">{ar ? 'النقاط' : 'Points'}</div>
              <div className="text-2xl font-black text-amber-500">{activeChild?.points ?? 0} ⭐</div>
            </div>
            <div className="rounded-2xl bg-white/85 px-4 py-3 text-center shadow-sm backdrop-blur">
              <div className="text-xs font-bold text-slate-500">{ar ? 'السلسلة' : 'Streak'}</div>
              <div className="text-2xl font-black text-orange-500">{activeChild?.streakDays ?? 1} 🔥</div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily goal ring (minutes today vs the child's goal) */}
      {activeChild &&
        (() => {
          const goal = dailyGoalProgress(activeChild.dailyGoalMinutes ?? 20, todaySeconds);
          const radius = 30;
          const circumference = 2 * Math.PI * radius;
          return (
            <section
              aria-label={ar ? 'هدف اليوم' : 'Daily goal'}
              className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm"
            >
              <svg
                role="img"
                aria-label={
                  ar
                    ? `أنجزت ${localizeDigits(goal.minutes, lang)} من ${localizeDigits(goal.goal, lang)} دقيقة اليوم`
                    : `${goal.minutes} of ${goal.goal} minutes done today`
                }
                width={80}
                height={80}
                viewBox="0 0 80 80"
              >
                <circle cx={40} cy={40} r={radius} fill="none" stroke="var(--surface-2)" strokeWidth={10} />
                <circle
                  cx={40}
                  cy={40}
                  r={radius}
                  fill="none"
                  stroke="var(--teal-700)"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - goal.percent / 100)}
                  transform="rotate(-90 40 40)"
                />
                <text
                  x={40}
                  y={45}
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-ui)', fontSize: '14px', fontWeight: 800, fill: 'var(--ink)' }}
                >
                  {localizeDigits(goal.percent, lang)}%
                </text>
              </svg>
              <div>
                <p className="text-base font-black text-slate-900">🎯 {ar ? 'هدف اليوم' : 'Today’s goal'}</p>
                <p className="text-sm font-bold text-slate-700">
                  {ar
                    ? `${localizeDigits(goal.minutes, lang)} من ${localizeDigits(goal.goal, lang)} دقيقة`
                    : `${goal.minutes} of ${goal.goal} minutes`}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  🔥 {ar ? `سلسلة ${localizeDigits(streak, lang)} أيام` : `${streak}-day streak`}
                </p>
              </div>
            </section>
          );
        })()}

      <Toast
        open={goalToast}
        onClose={() => setGoalToast(false)}
        message={ar ? 'وصلت لهدفك اليومي! 🎉' : 'Daily goal reached! 🎉'}
      />

      {/* Bobby daily teaser bubble */}
      <section className="relative flex items-end gap-3">
        <img src="./assets/icons/bobby-owl.svg" alt="Bobby" className="h-14 w-14 shrink-0 rounded-2xl bg-white p-1 shadow animate-float" />
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setRoute(teaser.route);
          }}
          className="relative max-w-2xl rounded-3xl rounded-bl-md border border-amber-100 bg-white px-5 py-3 text-start shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span className="me-2 text-xl">{teaser.icon}</span>
          <span className="text-sm font-bold text-slate-800">{ar ? teaser.textAr : teaser.textEn}</span>
          <span className="ms-2 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-600">
            {ar ? 'يلا نشوف! ←' : 'Take a look! →'}
          </span>
        </button>
      </section>

      {/* Mystery story hook (only while locked) */}
      {!mysteryUnlocked && (
        <section>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setRoute('stories');
            }}
            className="group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border-2 border-dashed border-purple-300 bg-gradient-to-l from-purple-50 via-white to-amber-50 p-5 text-start shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="pointer-events-none absolute -right-4 -top-8 text-8xl opacity-10 blur-[1px]">🗝️</div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-3xl">🔒</div>
            <div className="flex-1">
              <h4 className="font-black text-purple-900">{ar ? 'قصة سرية بتستناك…' : 'A secret story waits for you…'}</h4>
              <p className="text-xs font-bold text-purple-700">
                {ar
                  ? `كمل ${MYSTERY_UNLOCK_COUNT} قصص وبتتفتح لوحدها — كملت ${Math.min(completedCount, MYSTERY_UNLOCK_COUNT)} 👀`
                  : `Finish ${MYSTERY_UNLOCK_COUNT} stories and it opens by itself — you are at ${Math.min(completedCount, MYSTERY_UNLOCK_COUNT)} 👀`}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-purple-600 px-4 py-1.5 text-xs font-extrabold text-white shadow">
              {ar ? 'يلا اقرأ قصة' : 'Read a story'}
            </span>
          </button>
        </section>
      )}

      {/* Continue reading */}
      {continueStory && (
        <section>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              openStory(continueStory.story.id);
            }}
            className="group flex w-full items-center gap-4 overflow-hidden rounded-3xl bg-white p-4 text-start shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            {continueStory.story.coverImage ? (
              <img
                src={continueStory.story.coverImage}
                alt={ar ? continueStory.story.titleAr : continueStory.story.titleEn}
                className="h-20 w-28 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-4xl">
                {continueStory.story.coverEmoji}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-orange-600">🔖 {ar ? 'أكمل القراءة من حيث توقفت' : 'Continue where you left off'}</p>
              <h4 className="truncate text-lg font-black text-slate-900">
                {ar ? continueStory.story.titleAr : continueStory.story.titleEn}
              </h4>
              <p className="text-xs font-bold text-slate-500">
                {ar ? `وصلت لصفحة ${localizeDigits(continueStory.page, lang)}` : `You reached page ${continueStory.page}`}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1.5 text-xs font-extrabold text-white shadow">
              {ar ? 'كمّل ←' : 'Continue →'}
            </span>
          </button>
        </section>
      )}

      {/* Age sections of the library */}
      <section>
        <h3 className="mb-3 text-lg font-extrabold text-slate-800">📚 {ar ? 'مكتبة بوبي حسب العمر' : "Bobby's Library by Age"}</h3>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { age: '4-6', icon: '🌱', labelAr: 'من 4 إلى 6 سنوات', labelEn: 'Ages 4-6', bg: 'from-emerald-400 to-teal-500' },
            { age: '7-9', icon: '🚀', labelAr: 'من 7 إلى 9 سنوات', labelEn: 'Ages 7-9', bg: 'from-sky-400 to-blue-500' },
            { age: '10-12', icon: '🔭', labelAr: 'من 10 إلى 12 سنة', labelEn: 'Ages 10-12', bg: 'from-purple-500 to-indigo-600' },
          ].map((item) => (
            <button
              key={item.age}
              type="button"
              onClick={() => {
                playClickSound();
                setRoute('library');
              }}
              className={`flex flex-col items-center justify-center gap-1 rounded-3xl bg-gradient-to-br ${item.bg} p-4 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5`}
            >
              <span className="text-3xl drop-shadow sm:text-4xl">{item.icon}</span>
              <span className="text-sm font-extrabold sm:text-base">{ar ? item.labelAr : item.labelEn}</span>
              <span className="text-[11px] font-bold text-white/85">
                {ar
                  ? `${localizeDigits(books.filter((b) => b.ageGroup === item.age).length, lang)} كتابًا`
                  : `${books.filter((b) => b.ageGroup === item.age).length} books`}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Story of the Day */}
      {storyOfTheDay && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-lg font-extrabold text-slate-800">🌟 {ar ? 'قصة اليوم' : 'Story of the Day'}</h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
              {ar ? 'مختارة لكل الأبطال اليوم' : 'picked for every hero today'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              openStory(storyOfTheDay.id);
            }}
            className="group relative flex w-full flex-col items-stretch overflow-hidden rounded-3xl bg-white text-start shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row"
          >
            <div className="h-44 w-full overflow-hidden bg-amber-50 sm:h-auto sm:w-72">
              {storyOfTheDay.coverImage ? (
                <img
                  src={storyOfTheDay.coverImage}
                  alt={ar ? storyOfTheDay.titleAr : storyOfTheDay.titleEn}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 to-sky-100 text-6xl">
                  {storyOfTheDay.coverEmoji}
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center gap-2 p-5">
              <h4 className="text-xl font-black text-slate-900">
                {storyOfTheDay.coverEmoji} {ar ? storyOfTheDay.titleAr : storyOfTheDay.titleEn}
              </h4>
              <p className="text-sm text-slate-600">{ar ? storyOfTheDay.descriptionAr : storyOfTheDay.descriptionEn}</p>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-purple-700">{storyOfTheDay.category}</span>
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-700">👶 {storyOfTheDay.ageGroup}</span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700">⭐ {storyOfTheDay.rewardPoints}</span>
              </div>
              <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1.5 text-xs font-extrabold text-white shadow">
                {ar ? '🎧 اقرأ واستمع الآن' : '🎧 Read & Listen Now'}
              </span>
            </div>
          </button>
        </section>
      )}

      <BobbyGuide moment="greeting" />

      {/* Quick-Action Cards — library & stories first */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { route: 'stories' as const, icon: '📖', label: ar ? 'القصص' : 'Stories', bg: 'from-orange-500 to-amber-500' },
          { route: 'library' as const, icon: '📚', label: ar ? 'المكتبة' : 'Library', bg: 'from-teal-500 to-emerald-600' },
          { route: 'adventures' as const, icon: '🗺️', label: ar ? 'مغامرات بوبي' : "Bobby's Adventures", bg: 'from-amber-500 to-rose-500' },
          { route: 'games' as const, icon: '🎮', label: ar ? 'الألعاب' : 'Games', bg: 'from-sky-500 to-blue-600' },
          { route: 'quizzes' as const, icon: '❓', label: ar ? 'الاختبارات' : 'Quizzes', bg: 'from-emerald-400 to-teal-600' },
          { route: 'voice' as const, icon: '🎙️', label: ar ? 'المساعد الصوتي' : 'Voice AI', bg: 'from-purple-600 to-pink-500' },
        ].map((item) => (
          <button
            key={item.route}
            type="button"
            onClick={() => {
              playClickSound();
              setRoute(item.route);
            }}
            className={`flex flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-br ${item.bg} p-5 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
          >
            <span className="text-4xl drop-shadow">{item.icon}</span>
            <span className="text-base font-extrabold">{item.label}</span>
          </button>
        ))}
      </section>

      {/* Bobby episodes — standalone educational videos */}
      <section>
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setRoute('episodes');
          }}
          className="flex w-full items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-start transition hover:bg-orange-50"
        >
          <span className="text-2xl">🎬</span>
          <span className="flex-1">
            <span className="block text-sm font-extrabold text-orange-900">{ar ? 'حلقات بوبي التعليمية' : "Bobby's Educational Episodes"}</span>
            <span className="block text-xs font-bold text-orange-700/80">
              {ar
                ? 'كل حلقة حكاية مستقلة حوالي ٥ دقائق، اختار وشاهد بحرية'
                : 'Each episode is a standalone 5-minute story — pick and watch freely'}
            </span>
          </span>
          <span className="shrink-0 text-sm font-extrabold text-orange-700">{ar ? 'افتح ←' : 'Open →'}</span>
        </button>
      </section>

      {/* Curriculum — secondary entry for teachers & parents */}
      <section>
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setRoute('curriculum');
          }}
          className="flex w-full items-center gap-3 rounded-2xl border border-purple-100 bg-purple-50/60 px-4 py-3 text-start transition hover:bg-purple-50"
        >
          <span className="text-2xl">🏫</span>
          <span className="flex-1">
            <span className="block text-sm font-extrabold text-purple-900">{ar ? 'المناهج الدراسية' : 'School Curriculum'}</span>
            <span className="block text-xs font-bold text-purple-700/80">
              {ar
                ? 'للمعلم وولي الأمر: دروس KG1 حتى الصف السادس مع دليل المعلم والاختبارات'
                : 'For teachers & parents: KG1 to Grade 6 lessons with teacher guides & quizzes'}
            </span>
          </span>
          <span className="shrink-0 text-sm font-extrabold text-purple-700">{ar ? 'افتح ←' : 'Open →'}</span>
        </button>
      </section>

      {/* Illustrated Story Cards */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-800">{ar ? 'قصص مصورة مقترحة لك' : 'Illustrated Stories for You'}</h3>
          <button
            type="button"
            onClick={() => setRoute('library')}
            className="text-sm font-bold text-orange-600 hover:underline"
          >
            {ar ? 'عرض المكتبة ←' : 'View Library →'}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {restStories.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                playClickSound();
                openStory(s.id);
              }}
              className="group overflow-hidden rounded-3xl border border-orange-100 bg-white text-start shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
            >
              {s.coverImage ? (
                <div className="h-40 w-full overflow-hidden bg-amber-50">
                  <img
                    src={s.coverImage}
                    alt={ar ? s.titleAr : s.titleEn}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-amber-50 to-sky-50 text-5xl">{s.coverEmoji}</div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-slate-900">{ar ? s.titleAr : s.titleEn}</h4>
                  <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-600">
                    {ar ? 'اقرأ الآن' : 'Read Now'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ar ? s.descriptionAr : s.descriptionEn}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Achievements & Books */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-extrabold text-slate-800">🏆 {ar ? 'إنجازاتي' : 'My Achievements'}</h3>
          {achievements.length === 0 ? (
            <p className="text-sm text-slate-500">
              {ar ? 'اقرأ قصة أو أكمل اختبارًا لفتح أول إنجاز!' : 'Read a story or finish a quiz to unlock your first badge!'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {achievements.map((a) => (
                <span key={a.id} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                  <span>{a.icon}</span>
                  <span>{ar ? a.titleAr : a.titleEn}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-extrabold text-slate-800">📚 {ar ? 'كتب مقترحة' : 'Recommended Books'}</h3>
          <div className="space-y-2">
            {books.slice(0, 2).map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                <span className="text-2xl">{b.coverEmoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-800">{ar ? b.titleAr : b.titleEn}</div>
                  <div className="text-xs text-slate-500">{ar ? `العمر ${b.ageGroup}` : `Ages ${b.ageGroup}`}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
