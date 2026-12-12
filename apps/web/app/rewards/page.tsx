'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLang } from '../../lib/i18n';
import { apiFetch } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, LoadingState, ErrorState, Badge } from '../../components/ui';

export default function RewardsPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childId } = useChildSession();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!childId) return;
    try { setData(await apiFetch(`/rewards/${childId}`, { tokenKind: 'child' })); }
    catch (e: any) { setError(e?.message ?? t('error')); }
  }, [childId, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  if (!ready || !data) {
    if (error) return <ErrorState message={error} onRetry={load} />;
    return <LoadingState />;
  }

  const progressToNext = Math.min(100, ((data.xpPoints % 100) / 100) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-center text-3xl font-extrabold text-grape">🏅 {t('rewards')}</h1>
      <Card className="text-center">
        <div className="text-6xl" aria-hidden>🦉</div>
        <p className="mt-2 text-2xl font-extrabold">{t('level')} {data.level}</p>
        <p className="font-bold text-grape">✨ {data.xpPoints} {t('xp')}</p>
        <div className="mx-auto mt-3 h-4 max-w-md overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={Math.round(progressToNext)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-brand" style={{ width: `${progressToNext}%` }} />
        </div>
        <p className="mt-1 text-gray-600">{ar ? 'المستوى التالي عند' : 'Next level at'} {data.nextLevelAtXp} {t('xp')}</p>
        {data.dailyStreak && <p className="mt-2 font-bold text-brand">🔥 {ar ? 'أيام متتالية' : 'Day streak'}: {data.dailyStreak.currentStreakDays}</p>}
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">{ar ? 'شارات الإنجاز' : 'Achievement badges'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {(data.achievements ?? []).map((a: any) => (
            <Card key={a.key} className={a.earned ? '' : 'opacity-60 grayscale'}>
              <div className="flex items-center gap-3">
                <span className="text-4xl" aria-hidden>{a.iconEmoji}</span>
                <div>
                  <h3 className="font-extrabold">{ar ? a.titleAr : a.titleEn}</h3>
                  <p className="text-sm text-gray-600">{ar ? a.descriptionAr : a.descriptionEn}</p>
                  <p className="mt-1">{a.earned ? <Badge>✅ {ar ? 'مكتسبة' : 'Earned'}</Badge> : <Badge>🔒 +{a.xpReward} {t('xp')}</Badge>}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {(data.skills ?? []).length > 0 && (
        <Card>
          <h2 className="text-xl font-extrabold">🧠 {ar ? 'مهاراتي' : 'My skills'}</h2>
          <ul className="mt-3 space-y-2">
            {data.skills.map((sk: any) => (
              <li key={sk.key} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                <span>{ar ? sk.titleAr : sk.titleEn}</span><span>{sk.scorePercent}%</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <h2 className="text-xl font-extrabold">{ar ? 'أحدث النقاط' : 'Latest XP'}</h2>
        {(data.recentRewards ?? []).length === 0 ? (
          <p className="mt-2 text-gray-500">{ar ? 'أكمل قصة أو اختبارًا أو لعبة لكسب أول نقاطك!' : 'Finish a story, quiz or game to earn your first points!'}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.recentRewards.map((r: any) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                <span>{r.reason}</span><span dir="ltr">+{r.xpAmount} XP</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
