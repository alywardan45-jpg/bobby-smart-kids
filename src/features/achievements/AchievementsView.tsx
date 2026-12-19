import { useEffect, useState } from 'react';
import { BobbyMascot } from '../../components/ui';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import type { ChildAchievement, ReadingProgress } from '../../types/models';
import { localizeDigits } from '../../utils/digits';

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

  useEffect(() => {
    if (!activeChild) return;
    void db.readingProgress.where('childId').equals(activeChild.id).toArray().then(setProgress);
    void db.achievements.where('childId').equals(activeChild.id).toArray().then(setAchievements);
  }, [activeChild]);

  const booksRead = progress.filter((row) => row.completed).length;
  const favorites = progress.filter((row) => row.favorite).length;
  const points = activeChild?.points ?? 0;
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
    </div>
  );
}
