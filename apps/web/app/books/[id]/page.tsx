'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLang } from '../../../lib/i18n';
import { apiFetch, speak } from '../../../lib/api';
import { useChildSession } from '../../../lib/guards';
import { Badge, BigButton, Card, ErrorState, LoadingState } from '../../../components/ui';

interface BookPart { heading: string; text: string }
interface BookDetail {
  id: string; title: string; author: string; description: string; coverEmoji: string; coverUrl?: string | null;
  category: string; ageMin: number; ageMax: number; readingLevel: number; language: string;
  isbn13?: string | null; publicationYear?: number | null; subjects?: string[]; sourceName?: string;
  sourceUrl?: string | null; license?: string | null; content?: BookPart[] | null;
  progress?: { progressPercent: number; currentPartIndex: number; completed: boolean } | null;
}

export default function BookReaderPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, childId } = useChildSession();
  const [book, setBook] = useState<BookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [partIndex, setPartIndex] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);
  const [savedMessage, setSavedMessage] = useState('');

  const load = useCallback(async () => {
    if (!childId) return;
    setLoading(true); setError('');
    try {
      const data = await apiFetch<BookDetail>(`/books/${encodeURIComponent(params.id)}?childId=${encodeURIComponent(childId)}`, { tokenKind: 'child' });
      setBook(data);
      const sections = Array.isArray(data.content) ? data.content : [];
      setPartIndex(Math.min(data.progress?.currentPartIndex ?? 0, Math.max(0, sections.length - 1)));
      setProgressPercent(data.progress?.progressPercent ?? 0);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [childId, params.id, t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const parts = useMemo(() => Array.isArray(book?.content) ? book.content : [], [book]);
  const current = parts[partIndex];

  async function saveProgress(percent: number, index: number) {
    if (!childId || !book) return false;
    try {
      await apiFetch('/reading/progress', { method: 'POST', tokenKind: 'child', body: { childId, bookId: book.id, progressPercent: percent, currentPartIndex: index } });
      setProgressPercent(percent);
      setSavedMessage(percent >= 100 ? (ar ? 'أحسنت! أكملت قراءة الكتاب 🎉' : 'Well done! You finished the book 🎉') : (ar ? 'تم حفظ تقدم القراءة ✅' : 'Reading progress saved ✅'));
      return true;
    } catch (e: any) {
      setError(e?.message ?? t('error'));
      return false;
    }
  }

  async function advance() {
    if (partIndex >= parts.length - 1) return;
    const nextIndex = partIndex + 1;
    await saveProgress(Math.round((nextIndex / parts.length) * 100), nextIndex);
    setPartIndex(nextIndex);
  }

  async function finish() {
    if (!parts.length) return;
    await saveProgress(100, parts.length - 1);
  }

  if (!ready || loading) return <LoadingState />;
  if (error && !book) return <ErrorState message={error} onRetry={load} />;
  if (!book) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <button type="button" onClick={() => router.push('/books')} className="rounded-xl px-2 py-1 font-bold text-grape underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
        {ar ? '⬅️ العودة إلى مكتبة الكتب' : '⬅️ Back to the book library'}
      </button>
      <header className="text-center">
        <div className="text-7xl" aria-hidden>{book.coverEmoji || '📚'}</div>
        <h1 className="mt-2 text-3xl font-extrabold text-grape">{book.title}</h1>
        <p className="mt-1 text-gray-600">{ar ? 'تأليف' : 'By'}: {book.author}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Badge>{book.category}</Badge>
          <Badge>{ar ? 'العمر' : 'Age'} {book.ageMin}–{book.ageMax}</Badge>
          <Badge>{book.language === 'en' ? 'English' : 'العربية'}</Badge>
          <Badge>{ar ? 'مستوى القراءة' : 'Reading level'} {book.readingLevel}/5</Badge>
          {book.publicationYear && <Badge>{book.publicationYear}</Badge>}
          {book.isbn13 && <Badge>ISBN {book.isbn13}</Badge>}
        </div>
        {book.description && <p className="mx-auto mt-4 max-w-2xl leading-relaxed">{book.description}</p>}
        {book.subjects?.length ? <p className="mt-2 text-sm text-gray-600">{ar ? 'الموضوعات' : 'Subjects'}: {book.subjects.join('، ')}</p> : null}
        <p className="mt-2 text-xs text-gray-500">
          {ar ? 'المصدر' : 'Source'}: {book.sourceName ?? 'Bobby Smart Kids'}{book.license ? ` · ${book.license}` : ''}
          {book.sourceUrl && <>{' · '}<a href={book.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{ar ? 'صفحة المصدر (تفتح خارج الموقع)' : 'Source page (opens externally)'}</a></>}
        </p>
      </header>

      {error && <ErrorState message={error} />}
      {parts.length === 0 ? (
        <Card className="text-center">
          <h2 className="text-xl font-extrabold text-grape">{ar ? 'النص الكامل غير متاح داخل المكتبة بعد' : 'The full text is not available in the library yet'}</h2>
          <p className="mt-2">{ar ? 'تظهر هنا الكتب التي أُضيف نصها الكامل مع مصدر وترخيص موثّقين.' : 'Books appear here for in-app reading once their full text and verified source/license are added.'}</p>
        </Card>
      ) : (
        <>
          <section aria-label={ar ? 'قارئ الكتاب' : 'Book reader'}>
            <div className="h-4 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-brand transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="mt-2 text-center font-bold">{ar ? `تقدم القراءة: ${progressPercent}% · المقطع ${partIndex + 1} من ${parts.length}` : `Reading progress: ${progressPercent}% · Section ${partIndex + 1} of ${parts.length}`}</p>
            {current && (
              <Card className="!border-2 !border-sand !bg-cream">
                <h2 className="text-2xl font-extrabold text-grape">{current.heading}</h2>
                <p className="mt-3 whitespace-pre-wrap text-xl leading-[2]">{current.text}</p>
                <div className="mt-4"><BigButton tone="grape" onClick={() => speak(`${current.heading}. ${current.text}`, book.language === 'en' ? 'en' : 'ar')}>🔊 {t('listen')}</BigButton></div>
              </Card>
            )}
          </section>
          {savedMessage && <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-center font-bold text-green-700" role="status">{savedMessage}</p>}
          <div className="grid gap-3 sm:grid-cols-3">
            <BigButton tone="ghost" disabled={partIndex <= 0} onClick={() => { setPartIndex((i) => Math.max(0, i - 1)); setSavedMessage(''); }}>{ar ? '⬅️ السابق' : '⬅️ Previous'}</BigButton>
            {partIndex < parts.length - 1 ? (
              <BigButton tone="leaf" onClick={advance}>{ar ? 'التالي ➡️' : 'Next ➡️'}</BigButton>
            ) : (
              <BigButton tone="leaf" onClick={finish}>✅ {ar ? 'إنهاء القراءة' : 'Finish reading'}</BigButton>
            )}
            <BigButton tone="brand" onClick={() => router.push('/books')}>{ar ? '📚 كل الكتب' : '📚 All books'}</BigButton>
          </div>
        </>
      )}
    </div>
  );
}
