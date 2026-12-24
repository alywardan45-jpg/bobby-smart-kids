import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BobbyMascot } from '../../components/ui';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import type { Book, ChildAchievement, ReadingProgress, Story } from '../../types/models';
import { localizeDigits } from '../../utils/digits';
import { ADVENTURES } from '../adventures/adventuresData';
import { earnedCertificates, loadAdventureProgress, totalStars } from '../adventures/adventuresLogic';

interface BadgeSpec {
  key: string;
  icon: string;
  labelAr: string;
  labelEn: string;
  need: number;
}

const BADGES: BadgeSpec[] = [
  { key: 'first', icon: '🌱', labelAr: 'أول كتاب', labelEn: 'First book', need: 1 },
  { key: 'five', icon: '📚', labelAr: '٥ كتب', labelEn: '5 books', need: 5 },
  { key: 'ten', icon: '🏅', labelAr: '١٠ كتب', labelEn: '10 books', need: 10 },
  { key: 'twenty', icon: '👑', labelAr: '٢٠ كتاب', labelEn: '20 books', need: 20 },
  { key: 'fifty', icon: '🚀', labelAr: '٥٠ كتاب', labelEn: '50 books', need: 50 },
];

export default function AchievementsView() {
  const { lang, activeChild } = useAppStore();
  const ar = lang === 'ar';
  const [progress, setProgress] = useState<ReadingProgress[]>([]);
  const [achievements, setAchievements] = useState<ChildAchievement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [stories, setStories] = useState<Story[]>([]);

  useEffect(() => {
    if (!activeChild) return;
    void db.readingProgress.where('childId').equals(activeChild.id).toArray().then(setProgress);
    void db.achievements.where('childId').equals(activeChild.id).toArray().then(setAchievements);
  }, [activeChild]);

  useEffect(() => {
    void db.books.toArray().then(setBooks);
    void db.stories.toArray().then(setStories);
  }, []);

  const completedItems = progress.filter((row) => row.completed);
  const completedBooks = completedItems.filter((row) => row.itemType === 'book');
  const completedStories = completedItems.filter((row) => row.itemType === 'story');
  const titleFor = (row: ReadingProgress): string => {
    if (row.itemType === 'book') {
      const book = books.find((b) => b.id === row.itemId);
      return book ? (ar ? book.titleAr : book.titleEn) : row.itemId;
    }
    const story = stories.find((s) => s.id === row.itemId);
    return story ? (ar ? story.titleAr : story.titleEn) : row.itemId;
  };
  const latestCompleted = [...completedItems]
    .sort((a, b) => b.lastReadAt - a.lastReadAt)
    .slice(0, 5)
    .map(titleFor);
  const canPrint = completedItems.length > 0;
  const certificateDate = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-US', { dateStyle: 'long' }).format(new Date());
  const booksRead = completedBooks.length;
  const favorites = progress.filter((row) => row.favorite).length;
  const points = activeChild?.points ?? 0;
  const advProgress = loadAdventureProgress(activeChild?.id);
  const advStars = totalStars(advProgress);
  const certificates = earnedCertificates(ADVENTURES, advProgress);
  const streak = activeChild?.streakDays ?? 0;

  const stats = [
    { icon: '⭐', value: points, labelAr: 'نجوم', labelEn: 'Stars' },
    { icon: '📖', value: booksRead, labelAr: 'كتب مقروءة', labelEn: 'Books read' },
    { icon: '🔥', value: streak, labelAr: 'أيام متتالية', labelEn: 'Day streak' },
    { icon: '❤️', value: favorites, labelAr: 'مفضلة', labelEn: 'Favorites' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 800, color: 'var(--ink)' }} tabIndex={-1}>
            {ar ? 'إنجازاتي 🏅' : 'My Achievements 🏅'}
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-muted)', fontWeight: 600 }}>
            {ar ? `كل ما تكبر يا ${activeChild?.name ?? 'بطل'}، تكسب أكتر` : `Keep going, ${activeChild?.name ?? 'Hero'}`}
          </p>
        </div>
        <BobbyMascot mood="celebrating" size={72} />
      </header>

      <section
        className="grid grid-cols-2 md:grid-cols-4"
        style={{ gap: 'var(--space-3)' }}
        aria-label={ar ? 'ملخص الإنجازات' : 'Achievement summary'}
      >
        {stats.map((stat) => (
          <div
            key={stat.labelEn}
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-4)',
              boxShadow: 'var(--shadow-sm)',
              textAlign: 'center',
            }}
          >
            <div aria-hidden="true" style={{ fontSize: '2rem' }}>{stat.icon}</div>
            <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
              {localizeDigits(stat.value, lang)}
            </div>
            <div style={{ fontSize: 'var(--fs-xs)', fontWeight: 700, color: 'var(--ink-muted)' }}>
              {ar ? stat.labelAr : stat.labelEn}
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm" aria-label={ar ? 'مغامرات بوبي' : "Bobby's Adventures"}>
        <h2 className="text-lg font-extrabold text-slate-900">🗺️ {ar ? 'مغامرات بوبي' : "Bobby's Adventures"}</h2>
        <p className="mt-1 font-bold text-amber-600">⭐ {ar ? `نجوم المغامرات: ${advStars}` : `Adventure stars: ${advStars}`} · 🏅 {ar ? `المستوى ${activeChild?.level ?? 1}` : `Level ${activeChild?.level ?? 1}`}</p>
        {certificates.length > 0 ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {certificates.map((adv) => (
              <div key={adv.id} className="rounded-2xl bg-gradient-to-br from-amber-50 to-purple-50 p-4 ring-1 ring-amber-200">
                <div className="text-3xl">{adv.emoji} 🎓</div>
                <div className="mt-1 font-extrabold text-slate-900">{ar ? `شهادة إتمام: ${adv.titleAr}` : `Certificate: ${adv.titleEn}`}</div>
                <div className="text-sm font-bold text-purple-700">🏅 {ar ? adv.medalAr : adv.medalEn}</div>
                <div className="text-xs font-semibold text-slate-500">{activeChild?.name} · {certificateDate}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-slate-500">{ar ? 'أكمل مغامرة كاملة مع بوبي لتحصل على أول شهادة وميدالية!' : 'Complete a whole adventure with Bobby to earn your first certificate and medal!'}</p>
        )}
      </section>

      <section
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-4)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
        }}
      >
        <div>
          <h2 style={{ fontSize: 'var(--fs-md)', fontWeight: 800, color: 'var(--ink)' }}>
            🎓 {ar ? 'شهادة الإنجاز' : 'Achievement certificate'}
          </h2>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {canPrint
              ? ar
                ? 'شهادة جاهزة للطباعة فيها اسمك وإنجازاتك.'
                : 'A printable certificate with your name and achievements.'
              : ar
                ? 'اقرأ أول كتاب أو قصة عشان تفتح شهادتك!'
                : 'Read your first book or story to unlock your certificate!'}
          </p>
        </div>
        <button
          type="button"
          disabled={!canPrint}
          onClick={() => window.print()}
          style={{
            minHeight: 'var(--tap-min)',
            paddingInline: 'var(--space-4)',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: canPrint ? 'var(--shelf-700)' : 'var(--surface-2)',
            color: canPrint ? 'var(--white)' : 'var(--ink-muted)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
          }}
        >
          🖨️ {ar ? 'اطبع الشهادة' : 'Print certificate'}
        </button>
      </section>

      <section>
        <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, color: 'var(--ink)', marginBlockEnd: 'var(--space-3)' }}>
          {ar ? 'البادجات' : 'Badges'}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3" style={{ gap: 'var(--space-3)' }}>
          {BADGES.map((badge) => {
            const unlocked = booksRead >= badge.need;
            return (
              <div
                key={badge.key}
                aria-label={
                  unlocked
                    ? ar ? `${badge.labelAr}: مفتوحة` : `${badge.labelEn}: unlocked`
                    : ar ? `${badge.labelAr}: مقفولة، اقرأ ${badge.need} كتب` : `${badge.labelEn}: locked, read ${badge.need} books`
                }
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${unlocked ? 'var(--sun)' : 'var(--line)'}`,
                  backgroundColor: unlocked ? 'var(--surface)' : 'var(--surface-2)',
                  opacity: unlocked ? 1 : 0.6,
                  boxShadow: unlocked ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: '1.8rem',
                    filter: unlocked ? 'none' : 'grayscale(1)',
                  }}
                >
                  {unlocked ? badge.icon : '🔒'}
                </span>
                <div className="min-w-0">
                  <div style={{ fontWeight: 800, fontSize: 'var(--fs-sm)', color: 'var(--ink)' }}>
                    {ar ? badge.labelAr : badge.labelEn}
                  </div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
                    {unlocked
                      ? ar ? '✓ مفتوحة' : '✓ Unlocked'
                      : ar ? `اقرأ ${localizeDigits(badge.need, lang)} كتب` : `Read ${badge.need} books`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {achievements.length > 0 && (
        <section>
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, color: 'var(--ink)', marginBlockEnd: 'var(--space-3)' }}>
            {ar ? 'أوسمة خاصة' : 'Special medals'}
          </h2>
          <ul className="flex flex-wrap" style={{ gap: 'var(--space-2)', listStyle: 'none', padding: 0, margin: 0 }}>
            {achievements.map((achievement) => (
              <li
                key={achievement.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--shelf-100)',
                  color: 'var(--shelf-700)',
                  fontWeight: 800,
                  fontSize: 'var(--fs-xs)',
                }}
              >
                <span aria-hidden="true">{achievement.icon}</span>
                {ar ? achievement.titleAr : achievement.titleEn}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Print-only certificate (hidden on screen), portaled to <body> so the
          print stylesheet can hide the whole app and keep exactly one A4 page.
          The date and content follow the app language; the name is as stored. */}
      {createPortal(
      <section className="certificate-print" aria-hidden="true">
        <div className="certificate-frame">
          <p className="certificate-kicker">{ar ? 'أكاديمية بوبي للتعلم' : 'Bobby Learning Academy'}</p>
          <h2 className="certificate-title">{ar ? 'شهادة إنجاز' : 'Certificate of Achievement'}</h2>
          <p className="certificate-intro">{ar ? 'تُمنح هذه الشهادة إلى' : 'This certificate is awarded to'}</p>
          <p className="certificate-name">{activeChild?.name ?? (ar ? 'بطل' : 'Hero')}</p>
          <p className="certificate-line">
            {ar
              ? `لأنه أنهى ${localizeDigits(completedBooks.length, lang)} كتابًا و${localizeDigits(completedStories.length, lang)} قصة، وجمع ${localizeDigits(points, lang)} نجمة!`
              : `for finishing ${completedBooks.length} books and ${completedStories.length} stories, and collecting ${points} stars!`}
          </p>
          {latestCompleted.length > 0 && (
            <ul className="certificate-list">
              {latestCompleted.map((title, index) => (
                <li key={`${title}-${index}`}>{title}</li>
              ))}
            </ul>
          )}
          <p className="certificate-date">{certificateDate}</p>
          <p className="certificate-cheer">
            {ar ? 'أحسنت يا بطل! استمر في القراءة والاكتشاف.' : 'Well done, hero! Keep reading and discovering.'}
          </p>
          <p className="certificate-owl" aria-hidden="true">🦉</p>
        </div>
      </section>,
      document.body,
      )}
    </div>
  );
}
