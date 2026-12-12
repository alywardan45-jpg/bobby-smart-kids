'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLang } from '../../../lib/i18n';
import { apiFetch, speak } from '../../../lib/api';
import { useChildSession } from '../../../lib/guards';
import { Card, BigButton, LoadingState, ErrorState } from '../../../components/ui';

interface Question { id: string; text: string; type?: string; mediaUrl?: string | null; mediaEmoji?: string | null; options: string[] }
interface Playable { id: string; title: string; topic: string; language: string; questions: Question[] }
interface SubmitResult { score: number; correctCount: number; totalCount: number; xpEarned: number; results: { questionId: string; isCorrect: boolean; correctIndex: number; explanation: string | null }[] }

export default function QuizPlayPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, childId } = useChildSession();
  const [quiz, setQuiz] = useState<Playable | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [dragOrders, setDragOrders] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef<number>(Date.now());

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const data = await apiFetch<Playable>(`/quizzes/${params.id}?childId=${childId}`, { tokenKind: 'child' });
      setQuiz(data);
      startedAt.current = Date.now();
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, params.id, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  async function submit() {
    if (!quiz || !childId) return;
    const complete = quiz.questions.every((q) =>
      q.type === 'FILL_BLANK' ? (textAnswers[q.id] ?? '').trim() !== '' :
      q.type === 'DRAG_DROP' ? (dragOrders[q.id]?.length ?? 0) >= q.options.length :
      answers[q.id] !== undefined);
    if (!complete) {
      setError(ar ? 'أجب عن كل الأسئلة ثم أرسل إجاباتك.' : 'Answer every question, then submit.');
      return;
    }
    setSubmitting(true); setError('');
    try {
      const res = await apiFetch<SubmitResult>(`/quizzes/${quiz.id}/submit`, {
        method: 'POST', tokenKind: 'child',
        body: {
          childId,
          answers: quiz.questions.map((q) => q.type === 'FILL_BLANK'
            ? { questionId: q.id, selectedText: textAnswers[q.id] }
            : q.type === 'DRAG_DROP'
              ? { questionId: q.id, selectedText: JSON.stringify(dragOrders[q.id] ?? []) }
              : { questionId: q.id, selectedIndex: answers[q.id] }),
          timeSeconds: Math.round((Date.now() - startedAt.current) / 1000),
        },
      });
      setResult(res);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setSubmitting(false); }
  }

  if (!ready || loading) return <LoadingState />;
  if (error && !quiz) return <ErrorState message={error} onRetry={load} />;
  if (!quiz) return null;

  const resultById = new Map((result?.results ?? []).map((r) => [r.questionId, r]));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-center text-3xl font-extrabold text-grape">❓ {quiz.title}</h1>
      <p className="text-center font-bold text-gray-600">{quiz.topic} · {quiz.questions.length} {ar ? 'أسئلة' : 'questions'}</p>

      {error && <ErrorState message={error} />}

      {quiz.questions.map((q, qi) => {
        const r = resultById.get(q.id);
        return (
          <Card key={q.id}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-extrabold">{qi + 1}. {q.text}</h2>
              <button onClick={() => speak(q.text, quiz.language === 'en' ? 'en' : 'ar')} className="shrink-0 rounded-full bg-grape px-3 py-1.5 font-bold text-white" aria-label={t('listen')}>🔊</button>
            </div>
            {q.mediaEmoji && <div className="mt-2 text-center text-6xl" aria-hidden>{q.mediaEmoji}</div>}
            {q.type === 'FILL_BLANK' ? (
              <div className="mt-3">
                <input value={textAnswers[q.id] ?? ''} disabled={Boolean(result)} placeholder={ar ? 'اكتب إجابتك هنا…' : 'Type your answer…'}
                  onChange={(e) => setTextAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  className="w-full rounded-xl border-2 border-sand bg-white px-4 py-3 text-lg" aria-label={q.text} />
              </div>
            ) : q.type === 'DRAG_DROP' ? (
              <div className="mt-3">
                <div className="flex min-h-[3rem] flex-wrap items-center gap-2 rounded-xl bg-cream p-3 font-bold" aria-live="polite">
                  {(dragOrders[q.id] ?? []).length ? (dragOrders[q.id] ?? []).join(' ') : (ar ? 'اضغط الكلمات بالترتيب…' : 'Tap words in order…')}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {q.options.map((opt, oi) => {
                    const order = dragOrders[q.id] ?? [];
                    const usedCount = order.filter((w) => w === opt).length;
                    const totalCount = q.options.filter((w) => w === opt).length;
                    return (
                      <button key={oi} disabled={Boolean(result) || usedCount >= totalCount}
                        onClick={() => setDragOrders((d) => ({ ...d, [q.id]: [...(d[q.id] ?? []), opt] }))}
                        className="rounded-2xl border-2 border-sand bg-white px-4 py-2 text-lg font-bold hover:bg-cream disabled:opacity-40">{opt}</button>
                    );
                  })}
                </div>
                <button disabled={Boolean(result)} onClick={() => setDragOrders((d) => ({ ...d, [q.id]: [] }))} className="mt-2 font-bold text-grape underline disabled:opacity-40">{ar ? 'إعادة الترتيب' : 'Reset order'}</button>
              </div>
            ) : (
            <div className="mt-3 grid gap-2">
              {q.options.map((opt, oi) => {
                const selected = answers[q.id] === oi;
                const classes = r
                  ? oi === r.correctIndex ? 'border-leaf bg-green-50 font-extrabold' : selected ? 'border-red-400 bg-red-50' : 'border-sand'
                  : selected ? 'border-brand bg-cream font-extrabold' : 'border-sand hover:bg-cream';
                return (
                  <button key={oi} disabled={Boolean(result)} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={`rounded-2xl border-2 px-4 py-3 text-start text-lg transition ${classes}`}>
                    {String.fromCharCode(65 + oi)}. {opt}
                  </button>
                );
              })}
            </div>
            )}
            {r && (
              <p className={`mt-3 font-bold ${r.isCorrect ? 'text-leaf' : 'text-red-600'}`} role="status">
                {r.isCorrect ? t('correct') : t('wrong')}
                {(r as any).acceptedAnswers ? <span className="block font-normal text-gray-600">{ar ? 'الإجابة الصحيحة: ' : 'Correct answer: '}{(r as any).acceptedAnswers.join(q.type === 'FILL_BLANK' ? ' / ' : ' ')}</span> : null}
                {r.explanation ? <span className="block font-normal text-gray-600">💡 {r.explanation}</span> : null}
              </p>
            )}
          </Card>
        );
      })}

      {!result ? (
        <BigButton tone="leaf" onClick={submit} disabled={submitting}>{submitting ? t('loading') : t('submit')}</BigButton>
      ) : (
        <Card className="text-center">
          <div className="text-5xl" aria-hidden>{result.score === 100 ? '🏆' : '⭐'}</div>
          <h2 className="mt-2 text-2xl font-extrabold text-grape">{t('score')}: {result.score}%</h2>
          <p className="mt-1 font-bold">{result.correctCount}/{result.totalCount} · +{result.xpEarned} {t('xp')} ✨</p>
          <div className="mx-auto mt-4 grid max-w-md gap-2">
            <BigButton onClick={() => router.push('/quizzes')}>{ar ? 'اختبارات أخرى' : 'More quizzes'}</BigButton>
            <BigButton tone="ghost" onClick={() => router.push('/games')}>🎮 {t('games')}</BigButton>
          </div>
        </Card>
      )}
    </div>
  );
}
