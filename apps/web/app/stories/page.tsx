'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useLang } from '../../lib/i18n';
import { apiFetch } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, LoadingState, EmptyState, ErrorState, Badge } from '../../components/ui';
import Reveal from '../../components/Reveal';
import TiltCard from '../../components/TiltCard';

interface Story { id: string; title: string; description: string; coverEmoji: string; language: string; ageMin: number; ageMax: number; category: string; estimatedMinutes: number }

export default function StoriesPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childId } = useChildSession();
  const [items, setItems] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | 'ar' | 'en'>('all');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ childId, limit: '50' });
      if (langFilter !== 'all') params.set('language', langFilter);
      if (q) params.set('q', q);
      const data = await apiFetch<{ items: Story[] }>(`/stories?${params}`, { tokenKind: 'child' });
      setItems(data.items ?? []);
      const favs = await apiFetch<any[]>(`/favorites/${childId}`, { tokenKind: 'child' }).catch(() => []);
      setFavorites(new Set(favs.filter((f) => f.storyId).map((f) => f.storyId)));
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, langFilter, q, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  async function toggleFav(storyId: string) {
    if (!childId) return;
    try {
      const res = await apiFetch<{ favorited: boolean }>('/favorites', { method: 'POST', tokenKind: 'child', body: { childId, storyId } });
      setFavorites((prev) => { const next = new Set(prev); if (res.favorited) next.add(storyId); else next.delete(storyId); return next; });
    } catch { /* keep UI simple; favorites state refreshed on reload */ }
  }

  if (!ready) return <LoadingState />;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-grape">📖 {t('stories')}</h1>
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="min-w-[200px] flex-1 rounded-xl border-2 border-sand bg-white px-4 py-3" aria-label={t('search')} />
        <select value={langFilter} onChange={(e) => setLangFilter(e.target.value as any)} className="rounded-xl border-2 border-sand bg-white px-4 py-3 font-bold" aria-label={ar ? 'اللغة' : 'Language'}>
          <option value="all">{t('all')}</option><option value="ar">العربية</option><option value="en">English</option>
        </select>
      </div>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingState /> : items.length === 0 ? <Card><EmptyState text={ar ? 'لم نجد قصصًا مطابقة. جرّب كلمة أخرى أو غيّر اللغة.' : 'No matching stories. Try another word or language.'} /></Card> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s, idx) => (
            <Reveal key={s.id} delay={Math.min(idx,8)*60}><TiltCard><Card>
              <div className="text-center text-6xl" aria-hidden>{s.coverEmoji}</div>
              <h2 className="mt-2 text-center text-xl font-extrabold">{s.title}</h2>
              <p className="mt-1 text-center text-gray-600">{s.description}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <Badge>{s.category}</Badge>
                <Badge>{t('age')} {s.ageMin}–{s.ageMax}</Badge>
                <Badge>⏱️ {s.estimatedMinutes} {ar ? 'دقائق' : 'min'}</Badge>
              </div>
              <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                <Link href={`/stories/${s.id}`} className="rounded-2xl bg-brand px-4 py-3 text-center font-bold text-white hover:bg-brand-dark">📖 {ar ? 'اقرأ القصة' : 'Read story'}</Link>
                <button onClick={() => toggleFav(s.id)} aria-label={t('favorites')} className={`rounded-2xl border-2 px-4 py-3 text-xl ${favorites.has(s.id) ? 'border-berry bg-pink-50' : 'border-sand bg-white'}`}>
                  {favorites.has(s.id) ? '❤️' : '🤍'}
                </button>
              </div>
            </Card></TiltCard></Reveal>
          ))}
        </div>
      )}
      <p className="text-center text-sm text-gray-500">{ar ? 'المعروض يناسب عمر طفلك ومستوى قراءته.' : 'Shown stories match your child’s age and reading level.'}</p>
    </div>
  );
}
