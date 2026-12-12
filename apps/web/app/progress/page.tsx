'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLang } from '../../lib/i18n';
import { apiFetch, fetchChildMe, fetchParentMe } from '../../lib/api';
import { Card, LoadingState, ErrorState, Badge } from '../../components/ui';

function ProgressInner() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const search = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [children, setChildren] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>('');

  const loadFor = useCallback(async (id: string, kind: 'parent' | 'child' = 'parent') => {
    if (!id) return;
    setError('');
    try {
      setData(await apiFetch(`/dashboard/parent/${id}`, { tokenKind: kind }));
    } catch (e: any) { setError(e?.message ?? t('error')); }
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const paramId = search.get('childId');
      const parent = await fetchParentMe().catch(() => null);
      if (!cancelled && parent) {
        try {
          const list = await apiFetch<any[]>('/children', { tokenKind: 'parent' });
          if (cancelled) return;
          setChildren(list);
          const first = paramId || list[0]?.id || '';
          setSelected(first);
          loadFor(first, 'parent');
        } catch (e: any) { if (!cancelled) setError(e?.message ?? t('error')); }
        return;
      }
      const childProfile = await fetchChildMe().catch(() => null);
      const fallbackId = paramId ?? childProfile?.id ?? '';
      if (!cancelled && fallbackId) {
        setSelected(fallbackId);
        loadFor(fallbackId, 'child');
      }
    })();
    return () => { cancelled = true; };
  }, [search, loadFor, t]);

  if (error && !data) return <ErrorState message={error} onRetry={() => loadFor(selected)} />;
  if (!data) return <LoadingState />;

  const child = data.child;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-grape">📈 {t('progress')} — {child?.displayName}</h1>

      {children.length > 1 && (
        <label className="block font-bold">
          {ar ? 'اختر الطفل' : 'Choose child'}
          <select value={selected} onChange={(e) => { setSelected(e.target.value); loadFor(e.target.value); }} className="mt-1 w-full max-w-sm rounded-xl border-2 border-sand bg-white px-4 py-3">
            {children.map((c) => <option key={c.id} value={c.id}>{c.avatarEmoji} {c.displayName}</option>)}
          </select>
        </label>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="text-center"><div className="text-4xl">⭐</div><p className="text-2xl font-extrabold">{data.level}</p><p>{t('level')}</p></Card>
        <Card className="text-center"><div className="text-4xl">✨</div><p className="text-2xl font-extrabold">{data.xpPoints}</p><p>{t('xp')}</p></Card>
        <Card className="text-center"><div className="text-4xl">📖</div><p className="text-2xl font-extrabold">{data.completedStories}</p><p>{ar ? 'قصة مكتملة' : 'Stories finished'}</p></Card>
        <Card className="text-center"><div className="text-4xl">🎮</div><p className="text-2xl font-extrabold">{data.gameSessionsCompleted}</p><p>{ar ? 'لعبة مكتملة' : 'Games completed'}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-extrabold">❓ {ar ? 'نتائج الاختبارات حسب الموضوع' : 'Quiz results by topic'}</h2>
          {(data.topicStats ?? []).length === 0 ? <p className="mt-2 text-gray-500">{ar ? 'لا نتائج بعد — جرّب أول اختبار!' : 'No results yet — try the first quiz!'}</p> : (
            <ul className="mt-3 space-y-2">
              {data.topicStats.map((s: any) => (
                <li key={s.topic} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                  <span>{s.topic} ({s.attempts})</span><span>{s.averageScore}%</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {(data.strengths ?? []).map((s: string) => <Badge key={s}>💪 {s}</Badge>)}
            {(data.improvementAreas ?? []).map((s: string) => <Badge key={s}>🌱 {s}</Badge>)}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-extrabold">🗓️ {ar ? 'نشاط آخر ٧ أيام' : 'Activity — last 7 days'}</h2>
          {(data.activityLast7Days ?? []).length === 0 ? <p className="mt-2 text-gray-500">{ar ? 'لا نشاط مسجل بعد في آخر ٧ أيام.' : 'No activity recorded in the last 7 days.'}</p> : (
            <ul className="mt-3 space-y-2">
              {data.activityLast7Days.map((a: any) => (
                <li key={a.type} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                  <span>{a.type}</span><span>×{a.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-extrabold">📚 {ar ? 'سجل القراءة' : 'Reading history'}</h2>
        {(data.readingHistory ?? []).length === 0 ? <p className="mt-2 text-gray-500">{ar ? 'لا قراءة مسجلة بعد.' : 'No reading recorded yet.'}</p> : (
          <ul className="mt-3 space-y-2">
            {data.readingHistory.map((r: any) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                <span>{r.story?.coverEmoji ?? r.book?.coverEmoji ?? '📖'} {r.story?.title ?? r.book?.title ?? '—'}</span>
                <span>{r.completed ? '✅ 100%' : `${r.progressPercent}%`}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export default function ProgressPage() {
  return <Suspense fallback={<LoadingState />}><ProgressInner /></Suspense>;
}
