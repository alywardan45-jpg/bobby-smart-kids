import { useEffect, useState } from 'react';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';
import type { Book, ChildAchievement, Story } from '../../types/models';

export default function DashboardView() {
  const { lang, activeChild, setRoute, openStory } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [achievements, setAchievements] = useState<ChildAchievement[]>([]);

  useEffect(() => {
    db.stories.toArray().then(setStories);
    db.books.toArray().then(setBooks);
    if (activeChild) {
      db.achievements.where('childId').equals(activeChild.id).toArray().then(setAchievements);
    }
  }, [activeChild]);

  return (
    <div className="space-y-6">
      {/* Hero Banner matching visual showcase */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-amber-200 via-amber-100 to-sky-200 p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <img
              src="./assets/icons/bobby-owl.svg"
              alt="Bobby"
              className="h-20 w-20 shrink-0 rounded-2xl bg-white p-1.5 shadow-md"
            />
            <div>
              <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
                {ar ? `هيا نتعلم شيئًا ممتعًا اليوم يا ${activeChild?.name ?? 'بطل'}!` : `Let’s learn something fun today, ${activeChild?.name ?? 'Hero'}!`}
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {ar ? 'أنا بوبي البومة — قصص مصورة، ألعاب ذكية، ومساعد صوتي تفاعلي!' : 'I am Bobby the Owl — illustrated stories, smart games & interactive voice AI!'}
              </p>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setRoute('stories');
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-extrabold text-slate-900 shadow transition hover:scale-105"
              >
                <span>{ar ? 'ابدأ القراءة الآن' : 'Start Now'}</span>
                <span>{ar ? '←' : '→'}</span>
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

      {/* 4 Vibrant Quick-Action Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { route: 'stories' as const, icon: '📖', label: ar ? 'القصص' : 'Stories', bg: 'from-orange-500 to-amber-500' },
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
          {stories.slice(0, 3).map((s) => (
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
                <div className="flex h-40 w-full items-center justify-center bg-amber-50 text-5xl">{s.coverEmoji}</div>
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
