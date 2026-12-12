'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLang } from '../../../lib/i18n';
import { apiFetch, speak } from '../../../lib/api';
import { useChildSession } from '../../../lib/guards';
import { Card, BigButton, Badge, LoadingState, ErrorState } from '../../../components/ui';

interface Part { heading: string; text: string }
interface StoryDetail { id: string; title: string; description: string; coverEmoji: string; language: string; category: string; moralLesson: string; content: Part[]; progress?: { progressPercent: number; currentPartIndex: number } | null }

export default function StoryReaderPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, childId } = useChildSession();
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [partIndex, setPartIndex] = useState(0);
  const [savedMsg, setSavedMsg] = useState('');

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const data = await apiFetch<StoryDetail>(`/stories/${params.id}?childId=${childId}`, { tokenKind: 'child' });
      setStory(data);
      setPartIndex(Math.min(data.progress?.currentPartIndex ?? 0, Math.max(0, (data.content?.length ?? 1) - 1)));
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, params.id, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const parts: Part[] = useMemo(() => (Array.isArray(story?.content) ? story!.content : []), [story]);
  const percent = parts.length ? Math.round(((partIndex + 1) / parts.length) * 100) : 0;

  async function saveProgress(pct: number) {
    if (!childId || !story) return;
    try {
      await apiFetch('/reading/progress', { method: 'POST', tokenKind: 'child', body: { childId, storyId: story.id, progressPercent: pct, currentPartIndex: partIndex } });
      setSavedMsg(pct >= 100 ? (ar ? 'أحسنت! أكملت القصة وكسبت نقاطًا 🎉' : 'Well done! Story finished, XP earned 🎉') : (ar ? 'تم حفظ تقدمك ✅' : 'Progress saved ✅'));
    } catch (e: any) { setError(e?.message ?? t('error')); }
  }

  if (!ready || loading) return <LoadingState />;
  if (error && !story) return <ErrorState message={error} onRetry={load} />;
  if (!story) return null;

  const current = parts[partIndex];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="text-center">
        <div className="text-6xl" aria-hidden>{story.coverEmoji}</div>
        <h1 className="mt-2 text-3xl font-extrabold text-grape">{story.title}</h1>
        <div className="mt-2 flex justify-center gap-2">
          <Badge>{story.category}</Badge>
          <Badge>{story.language === 'en' ? 'English' : 'العربية'}</Badge>
        </div>
      </div>

      <div className="h-4 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-brand transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-center font-bold">{ar ? 'تقدم القراءة' : 'Reading progress'}: {percent}%</p>

      {current && (
        <Card className="!bg-cream !border-2 !border-sand">
          <h2 className="text-xl font-extrabold text-grape">{current.heading}</h2>
          <p className="mt-2 text-xl leading-[2]">{current.text}</p>
          <div className="mt-4">
            <BigButton tone="grape" onClick={() => speak(`${current.heading}. ${current.text}`, story.language === 'en' ? 'en' : 'ar')}>🔊 {t('listen')}</BigButton>
          </div>
        </Card>
      )}

      {savedMsg && <p className="rounded-xl bg-green-50 border border-green-200 p-3 text-center font-bold text-green-700" role="status">{savedMsg}</p>}
      {error && <ErrorState message={error} />}

      <div className="grid gap-3 sm:grid-cols-2">
        <BigButton tone="ghost" disabled={partIndex === 0} onClick={() => { setPartIndex((i) => Math.max(0, i - 1)); setSavedMsg(''); }}>{ar ? '⬅️ السابق' : '⬅️ Previous'}</BigButton>
        {partIndex < parts.length - 1 ? (
          <BigButton tone="leaf" onClick={async () => { await saveProgress(Math.round(((partIndex + 1) / parts.length) * 100)); setPartIndex((i) => i + 1); }}>{t('next')} ➡️</BigButton>
        ) : (
          <BigButton tone="leaf" onClick={() => saveProgress(100)}>✅ {t('finish')}</BigButton>
        )}
      </div>

      {partIndex >= parts.length - 1 && story.moralLesson && (
        <Card className="text-center">
          <h2 className="text-xl font-extrabold text-grape">💡 {ar ? 'العِبرة من القصة' : 'Moral of the story'}</h2>
          <p className="mt-2 text-lg leading-relaxed">{story.moralLesson}</p>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <BigButton tone="brand" onClick={() => router.push('/quizzes')}>❓ {ar ? 'التالي: اختبر نفسك' : 'Next: quiz yourself'}</BigButton>
        <BigButton tone="ghost" onClick={() => router.push('/stories')}>⬅️ {ar ? 'كل القصص' : 'All stories'}</BigButton>
      </div>
    </div>
  );
}
