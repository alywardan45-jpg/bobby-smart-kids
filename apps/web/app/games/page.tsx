'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLang } from '../../lib/i18n';
import { apiFetch } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, LoadingState, ErrorState, EmptyState } from '../../components/ui';

interface Game { id: string; key: string; titleAr: string; titleEn: string; descriptionAr: string; descriptionEn: string }

const ICONS: Record<string, string> = {
  'memory-match': '🃏', 'word-builder': '🔤', 'math-challenge': '➗', 'alphabet-game': '🔤',
  'shape-recognition': '🔺', 'animal-recognition': '🦁', 'vocabulary-builder': '📖', 'word-matching': '🐢',
  'spelling-game': '✍️', 'puzzle-game': '🧩', 'reading-challenge': '📚',
};

export default function GamesHubPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready } = useChildSession();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    apiFetch<Game[]>('/games', { tokenKind: 'child' })
      .then(setGames)
      .catch((e) => setError(e?.message ?? t('error')))
      .finally(() => setLoading(false));
  }, [ready, t]);

  if (!ready || loading) return <LoadingState />;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-grape">🎮 {t('games')}</h1>
      {error && <ErrorState message={error} />}
      {games.length === 0 && !error ? <Card><EmptyState /></Card> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <Card key={g.id}>
              <div className="text-center text-6xl" aria-hidden>{ICONS[g.key] ?? '🎮'}</div>
              <h2 className="mt-2 text-center text-xl font-extrabold">{ar ? g.titleAr : g.titleEn}</h2>
              <p className="mt-1 text-center text-gray-600">{ar ? g.descriptionAr : g.descriptionEn}</p>
              <div className="mt-4">
                <Link href={`/games/${g.key}`} className="block rounded-2xl bg-brand px-4 py-3 text-center font-bold text-white hover:bg-brand-dark">▶️ {t('play')}</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
