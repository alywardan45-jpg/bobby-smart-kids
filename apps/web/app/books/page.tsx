'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useLang } from '../../lib/i18n';
import { apiFetch } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, LoadingState, EmptyState, ErrorState, Badge, BigButton } from '../../components/ui';

interface Book { id: string; title: string; author: string; description: string; coverEmoji: string; category: string; ageMin: number; ageMax: number; readingLevel: number; language: string; isbn13?: string | null; publicationYear?: number | null; sourceName?: string; license?: string | null }
interface BookPage { items: Book[]; total: number; page: number; totalPages: number }

export default function BooksPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childId } = useChildSession();
  const [items, setItems] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [langFilter, setLangFilter] = useState<'all' | 'ar' | 'en'>('all');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [recs, setRecs] = useState<any[] | null>(null);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => { setDebouncedQ(q.trim()); setPage(1); }, 300);
    return () => window.clearTimeout(timer);
  }, [q]);

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ childId, limit: '24', page: String(page) });
      if (langFilter !== 'all') params.set('language', langFilter);
      if (debouncedQ) params.set('q', debouncedQ);
      const data = await apiFetch<BookPage>(`/books?${params}`, { tokenKind: 'child' });
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
      const favs = await apiFetch<any[]>(`/favorites/${childId}`, { tokenKind: 'child' }).catch(() => []);
      setFavorites(new Set(favs.filter((f) => f.bookId).map((f) => f.bookId)));
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, debouncedQ, langFilter, page, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  async function recommend() {
    if (!childId) return;
    setRecLoading(true); setError('');
    try {
      const data = await apiFetch<{ suggestions: any[] }>(`/ai/recommendations?childId=${childId}&language=${lang}`, { tokenKind: 'child' });
      setRecs(data.suggestions);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setRecLoading(false); }
  }

  async function toggleFav(bookId: string) {
    if (!childId) return;
    try {
      const res = await apiFetch<{ favorited: boolean }>('/favorites', { method: 'POST', tokenKind: 'child', body: { childId, bookId } });
      setFavorites((prev) => { const next = new Set(prev); if (res.favorited) next.add(bookId); else next.delete(bookId); return next; });
    } catch { /* refreshed on reload */ }
  }

  if (!ready) return <LoadingState />;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-grape">📚 {t('books')}</h1>
      <Card className="!bg-grape text-white">
        <h2 className="text-xl font-extrabold">{ar ? 'بوبي يرشّح لك كتابًا 📚' : 'Bobby recommends a book 📚'}</h2>
        <p className="mt-1">{ar ? 'اختيارات مناسبة لعمرك ومستوى قراءتك واهتماماتك من مكتبة بوبي الفعلية.' : 'Picks matched to your age, reading level and interests from Bobby’s real library.'}</p>
        <div className="mt-3 max-w-xs"><BigButton onClick={recommend} disabled={recLoading}>{recLoading ? t('loading') : (ar ? 'رشّح لي كتابًا' : 'Recommend a book')}</BigButton></div>
        {recs && (
          recs.length === 0 ? <p className="mt-3">{ar ? 'لا توجد ترشيحات في هذه اللغة بعد.' : 'No recommendations in this language yet.'}</p> : (
            <ul className="mt-3 space-y-2">
              {recs.map((r) => <li key={r.id} className="rounded-xl bg-white/15 p-3 font-bold">📖 {r.title} — <span className="font-normal">{r.reason}</span></li>)}
            </ul>
          )
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="min-w-[200px] flex-1 rounded-xl border-2 border-sand bg-white px-4 py-3" aria-label={t('search')} />
        <select value={langFilter} onChange={(e) => { setLangFilter(e.target.value as any); setPage(1); }} className="rounded-xl border-2 border-sand bg-white px-4 py-3 font-bold" aria-label={ar ? 'اللغة' : 'Language'}>
          <option value="all">{t('all')}</option><option value="ar">العربية</option><option value="en">English</option>
        </select>
      </div>
      {!loading && <p className="text-sm font-bold text-gray-600">{ar ? `عدد الكتب المطابقة: ${total.toLocaleString('ar-EG')}` : `${total.toLocaleString('en-US')} matching books`}</p>}

      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingState /> : items.length === 0 ? <Card><EmptyState text={ar ? 'لم نجد كتبًا مطابقة لبحثك.' : 'No matching books found.'} /></Card> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((b) => (
              <Card key={b.id}>
                <div className="text-center text-6xl" aria-hidden>{b.coverEmoji}</div>
                <h2 className="mt-2 text-center text-xl font-extrabold"><Link href={`/books/${encodeURIComponent(b.id)}`} className="rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{b.title}</Link></h2>
                <p className="text-center text-sm text-gray-500">{ar ? 'تأليف' : 'By'}: {b.author}</p>
                <p className="mt-1 text-center text-gray-600">{b.description}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <Badge>{b.category}</Badge><Badge>{t('age')} {b.ageMin}–{b.ageMax}</Badge><Badge>📈 {b.readingLevel}/5</Badge>
                  {b.publicationYear && <Badge>{b.publicationYear}</Badge>}
                </div>
                <p className="mt-2 text-center text-xs text-gray-500">{ar ? 'المصدر' : 'Source'}: {b.sourceName ?? 'Bobby Smart Kids'}{b.license ? ` · ${b.license}` : ''}</p>
                <div className="mt-4">
                  <button onClick={() => toggleFav(b.id)} className={`w-full rounded-2xl border-2 px-4 py-3 font-bold ${favorites.has(b.id) ? 'border-berry bg-pink-50' : 'border-sand bg-white'}`}>
                    {favorites.has(b.id) ? '❤️' : '🤍'} {t('favorites')}
                  </button>
                </div>
              </Card>
            ))}
          </div>
          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-3" aria-label={ar ? 'صفحات الكتب' : 'Book pages'}>
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="rounded-xl border-2 border-sand px-4 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-50">{ar ? 'السابق' : 'Previous'}</button>
              <span aria-live="polite" className="font-bold">{ar ? `صفحة ${page} من ${totalPages}` : `Page ${page} of ${totalPages}`}</span>
              <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-xl border-2 border-sand px-4 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-50">{ar ? 'التالي' : 'Next'}</button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
