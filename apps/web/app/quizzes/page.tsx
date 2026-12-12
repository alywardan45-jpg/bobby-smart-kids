'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useLang } from '../../lib/i18n';
import { apiFetch } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, LoadingState, EmptyState, ErrorState, Badge } from '../../components/ui';

interface Quiz { id: string; title: string; topic: string; language: string; difficulty: number; questionCount: number }

export default function QuizzesPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childId } = useChildSession();
  const [items, setItems] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<any[]>([]);

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const data = await apiFetch<{ items: Quiz[] }>(`/quizzes?childId=${childId}&limit=50`, { tokenKind: 'child' });
      setItems(data.items ?? []);
      const hist = await apiFetch<any[]>(`/quizzes/history/${childId}`, { tokenKind: 'child' }).catch(() => []);
      setHistory(hist);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  if (!ready) return <LoadingState />;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-grape">❓ {t('quizzes')}</h1>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingState /> : items.length === 0 ? <Card><EmptyState text={ar ? 'لا توجد اختبارات مناسبة لعمرك بعد.' : 'No quizzes for your age yet.'} /></Card> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((quiz) => (
            <Card key={quiz.id}>
              <div className="text-center text-5xl" aria-hidden>❓</div>
              <h2 className="mt-2 text-center text-xl font-extrabold">{quiz.title}</h2>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <Badge>{quiz.topic}</Badge>
                <Badge>{ar ? 'أسئلة' : 'Questions'}: {quiz.questionCount}</Badge>
                <Badge>{ar ? 'مستوى' : 'Level'} {quiz.difficulty}/3</Badge>
              </div>
              <div className="mt-4">
                <Link href={`/quizzes/${quiz.id}`} className="block rounded-2xl bg-leaf px-4 py-3 text-center font-bold text-white hover:opacity-90">▶️ {t('play')}</Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <Card>
          <h2 className="text-xl font-extrabold">📜 {ar ? 'آخر نتائجي' : 'My recent results'}</h2>
          <ul className="mt-3 space-y-2">
            {history.slice(0, 5).map((h) => (
              <li key={h.id} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                <span>{h.quiz?.title ?? h.quizId}</span>
                <span>{t('score')}: {h.score}% ({h.correctCount}/{h.totalCount})</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
