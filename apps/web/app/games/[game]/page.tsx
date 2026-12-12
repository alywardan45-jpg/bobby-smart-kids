'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLang } from '../../../lib/i18n';
import { apiFetch } from '../../../lib/api';
import { useChildSession } from '../../../lib/guards';
import { Card, BigButton, LoadingState, ErrorState } from '../../../components/ui';

const TITLES: Record<string, { ar: string; en: string }> = {
  'memory-match': { ar: 'لعبة الذاكرة 🃏', en: 'Memory Match 🃏' },
  'word-builder': { ar: 'بنّاء الكلمات 🔤', en: 'Word Builder 🔤' },
  'math-challenge': { ar: 'تحدي الرياضيات ➗', en: 'Math Challenge ➗' },
  'alphabet-game': { ar: 'لعبة الحروف 🔤', en: 'Alphabet Game 🔤' },
  'shape-recognition': { ar: 'تعرّف على الأشكال 🔺', en: 'Shape Recognition 🔺' },
  'animal-recognition': { ar: 'تعرّف على الحيوانات 🦁', en: 'Animal Recognition 🦁' },
  'vocabulary-builder': { ar: 'بناء المفردات 📖', en: 'Vocabulary Builder 📖' },
  'word-matching': { ar: 'مطابقة الكلمات 🐢', en: 'Word Matching 🐢' },
  'spelling-game': { ar: 'لعبة الإملاء ✍️', en: 'Spelling Game ✍️' },
  'puzzle-game': { ar: 'لعبة الترتيب 🧩', en: 'Puzzle Game 🧩' },
  'reading-challenge': { ar: 'تحدي القراءة 📚', en: 'Reading Challenge 📚' },
};

const CHOICE_GAMES = ['alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder', 'reading-challenge'];

export default function GamePlayPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const params = useParams<{ game: string }>();
  const router = useRouter();
  const { ready, childId } = useChildSession();
  const gameKey = params.game;
  const meta = TITLES[gameKey] ?? { ar: 'لعبة', en: 'Game' };

  const [difficulty, setDifficulty] = useState(1);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const startedAt = useRef<number>(Date.now());

  const [memorized, setMemorized] = useState(false);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [flipsHistory, setFlipsHistory] = useState<number[]>([]);

  const [tiles, setTiles] = useState<string[]>([]);
  const [picked, setPicked] = useState<number[]>([]); // tile indexes in TAP order
  const [mathAnswers, setMathAnswers] = useState<string[]>([]);
  const [choiceAnswers, setChoiceAnswers] = useState<number[]>([]);
  const [spellingText, setSpellingText] = useState('');
  const [selectedPair, setSelectedPair] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<number, number>>({});
  const [puzzleOrder, setPuzzleOrder] = useState<string[]>([]);

  useEffect(() => {
    if (gameKey === 'memory-match' && challenge?.deck && !result) {
      setMemorized(true);
      const timer = setTimeout(() => setMemorized(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [challenge, gameKey, result]);

  async function start() {
    if (!childId) return;
    setBusy(true); setError(''); setResult(null);
    startedAt.current = Date.now();
    try {
      const data = await apiFetch<any>('/games/sessions', { method: 'POST', tokenKind: 'child', body: { childId, gameKey, difficulty } });
      setSessionId(data.sessionId);
      setChallenge(data.challenge);
      setFlipped([]); setMatched(new Set()); setMoves(0); setFlipsHistory([]);
      setSpellingText(''); setMatchedPairs({}); setSelectedPair(null); setPuzzleOrder([]);
      if (gameKey === 'word-builder') {
        setTiles(data.challenge.letters ?? []);
        setPicked([]);
      }
      if (gameKey === 'math-challenge') setMathAnswers(new Array((data.challenge.questions ?? []).length).fill(''));
      if (CHOICE_GAMES.includes(gameKey)) setChoiceAnswers(new Array((data.challenge.questions ?? []).length).fill(-1));
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setBusy(false); }
  }

  async function complete(payload: Record<string, unknown>) {
    if (!childId || !sessionId) return;
    setBusy(true); setError('');
    try {
      const res = await apiFetch<any>(`/games/sessions/${sessionId}/complete`, {
        method: 'POST', tokenKind: 'child',
        body: { childId, durationSeconds: Math.round((Date.now() - startedAt.current) / 1000), ...payload },
      });
      setResult(res);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setBusy(false); }
  }

  const deck: any[] = challenge?.deck ?? [];
  const pairs: number = challenge?.pairs ?? 0;

  function flipCard(idx: number) {
    if (memorized || result || busy || flipped.length >= 2 || flipped.includes(idx)) return;
    const card = deck[idx];
    if (!card || matched.has(card.emoji)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const nextFlips = [...flipsHistory, next[0], next[1]];
      setFlipsHistory(nextFlips);
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (deck[a].emoji === deck[b].emoji) {
        const newMatched = new Set(matched);
        newMatched.add(deck[a].emoji);
        setMatched(newMatched);
        setFlipped([]);
        if (newMatched.size === pairs) complete({ moves: moves + 1, pairsFound: pairs, flips: nextFlips });
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }

  const formedWord = picked.map((idx) => tiles[idx]).join('');
  const matchPairsList: any[] = challenge?.pairs ?? [];
  const matchNames: string[] = challenge?.names ?? [];
  const puzzleItems: any[] = challenge?.items ?? [];

  if (!ready) return <LoadingState />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-center text-3xl font-extrabold text-grape">{ar ? meta.ar : meta.en}</h1>

      <Card>
        <label className="block text-start font-bold">
          {ar ? 'مستوى الصعوبة' : 'Difficulty'}
          <select value={difficulty} onChange={(e) => { setDifficulty(Number(e.target.value)); setSessionId(null); setChallenge(null); setResult(null); }} className="mt-1 w-full rounded-xl border-2 border-sand bg-white px-4 py-3">
            <option value={1}>{ar ? 'سهل' : 'Easy'} (1)</option>
            <option value={2}>{ar ? 'متوسط' : 'Medium'} (2)</option>
            <option value={3}>{ar ? 'متقدم' : 'Advanced'} (3)</option>
          </select>
        </label>
        <div className="mt-3">
          <BigButton tone="grape" onClick={start} disabled={busy}>{busy && !challenge ? t('loading') : `▶️ ${t('start')}`}</BigButton>
        </div>
        {gameKey === 'memory-match' && challenge && !result && (
          <p className="mt-3 text-center font-bold text-grape" role="status">
            {memorized ? (ar ? '👀 احفظ البطاقات… ستختفي بعد لحظات!' : '👀 Memorize the cards… they will hide soon!') : `${ar ? 'حركات' : 'Moves'}: ${moves} · ${ar ? 'أزواج' : 'Pairs'}: ${matched.size}/${pairs}`}
          </p>
        )}
      </Card>

      {error && <ErrorState message={error} />}

      {sessionId && !result && gameKey === 'memory-match' && deck.length > 0 && (
        <div className="grid grid-cols-4 gap-3" aria-label={ar ? meta.ar : meta.en}>
          {deck.map((card: any, idx: number) => {
            const faceUp = memorized || flipped.includes(idx) || matched.has(card.emoji);
            return (
              <button key={card.cardId} onClick={() => flipCard(idx)} disabled={faceUp}
                className={`aspect-square rounded-2xl text-4xl shadow transition ${faceUp ? 'bg-white' : 'bg-grape hover:bg-brand'}`}
                aria-label={faceUp ? card.emoji : ar ? 'بطاقة مقلوبة' : 'Face-down card'}>
                {faceUp ? card.emoji : '🦉'}
              </button>
            );
          })}
        </div>
      )}

      {sessionId && !result && gameKey === 'word-builder' && (
        <Card>
          <p className="text-center text-lg font-bold">{ar ? 'رتّب الحروف لتكوّن الكلمة الصحيحة:' : 'Arrange the letters to build the right word:'}</p>
          <div className="mt-4 flex h-16 items-center justify-center gap-1 rounded-2xl bg-cream text-3xl font-extrabold tracking-widest" aria-live="polite">{formedWord || '……'}</div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {tiles.map((letter, i) => (
              <button key={i} onClick={() => setPicked((p) => [...p, i])} disabled={picked.includes(i)}
                className={`h-14 w-12 rounded-2xl text-2xl font-extrabold ${picked.includes(i) ? 'bg-gray-200 text-gray-300' : 'bg-brand text-white hover:bg-brand-dark'}`}>{letter}</button>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <BigButton tone="ghost" onClick={() => setPicked([])}>{ar ? 'إعادة' : 'Reset'}</BigButton>
            <BigButton tone="leaf" disabled={!formedWord || busy} onClick={() => complete({ formedWord })}>{ar ? 'تحقق من الكلمة' : 'Check word'}</BigButton>
          </div>
        </Card>
      )}

      {sessionId && !result && gameKey === 'math-challenge' && (
        <div className="space-y-3">
          {(challenge?.questions ?? []).map((q: any, i: number) => (
            <Card key={q.id}>
              <label className="font-bold text-lg">
                {i + 1}. <span dir="ltr">{q.a} {q.op === '+' ? '+' : '−'} {q.b} = ?</span>
                <input type="number" inputMode="numeric" value={mathAnswers[i] ?? ''} placeholder="؟"
                  onChange={(e) => setMathAnswers((a) => a.map((v, idx) => (idx === i ? e.target.value : v)))}
                  className="mt-2 w-full rounded-xl border-2 border-sand bg-white px-4 py-3 text-xl" aria-label={`${q.a} ${q.op} ${q.b}`} />
              </label>
            </Card>
          ))}
          <BigButton tone="leaf" disabled={busy || mathAnswers.some((v) => v === '')} onClick={() => complete({ answers: mathAnswers.map((v) => Number(v)) })}>{t('submit')}</BigButton>
        </div>
      )}

      {sessionId && !result && CHOICE_GAMES.includes(gameKey) && (
        <div className="space-y-3">
          {(challenge?.questions ?? []).map((q: any, i: number) => (
            <Card key={q.id} className={gameKey === 'reading-challenge' ? '!bg-cream !border-2 !border-sand' : ''}>
              {q.passage && <p className="mb-3 rounded-xl bg-white p-3 leading-relaxed">{q.passage}</p>}
              <div className="text-center">
                {q.promptEmoji && <span className="text-6xl" aria-hidden>{q.promptEmoji}</span>}
                {q.promptText && <p className="mt-1 text-3xl font-extrabold">{q.promptText}</p>}
              </div>
              <div className="mt-3 grid gap-2">
                {q.options.map((opt: string, oi: number) => (
                  <button key={oi} onClick={() => setChoiceAnswers((a) => a.map((v, idx) => (idx === i ? oi : v)))}
                    className={`rounded-2xl border-2 px-4 py-3 text-lg ${choiceAnswers[i] === oi ? 'border-brand bg-cream font-extrabold' : 'border-sand hover:bg-cream'}`}>
                    {String.fromCharCode(65 + oi)}. {opt}
                  </button>
                ))}
              </div>
            </Card>
          ))}
          <BigButton tone="leaf" disabled={busy || choiceAnswers.some((v) => v < 0)} onClick={() => complete({ answers: choiceAnswers })}>{t('submit')}</BigButton>
        </div>
      )}

      {sessionId && !result && gameKey === 'word-matching' && (
        <Card>
          <p className="text-center font-bold">{ar ? 'اضغط حيوانًا ثم اسمه الصحيح:' : 'Tap an animal, then its correct name:'}</p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {matchPairsList.map((p: any, i: number) => (
              <button key={i} onClick={() => setSelectedPair(i)} disabled={matchedPairs[i] !== undefined}
                className={`aspect-square rounded-2xl text-4xl ${matchedPairs[i] !== undefined ? 'bg-green-100' : selectedPair === i ? 'bg-brand' : 'bg-cream border-2 border-sand'}`}>{p.emoji}</button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {matchNames.map((name: string, ni: number) => {
              const usedBy = Object.values(matchedPairs).includes(ni);
              return (
                <button key={ni} disabled={usedBy || selectedPair === null}
                  onClick={() => { if (selectedPair !== null) { setMatchedPairs((m) => ({ ...m, [selectedPair]: ni })); setSelectedPair(null); } }}
                  className={`rounded-2xl border-2 px-3 py-3 font-bold ${usedBy ? 'border-leaf bg-green-50' : 'border-sand hover:bg-cream'}`}>{name}</button>
              );
            })}
          </div>
          <div className="mt-4">
            <BigButton tone="leaf" disabled={busy || Object.keys(matchedPairs).length < matchPairsList.length}
              onClick={() => complete({ matchedPairs: matchPairsList.map((_: any, i: number) => matchedPairs[i]) })}>
              {ar ? 'تحقق من المطابقات' : 'Check matches'}
            </BigButton>
          </div>
        </Card>
      )}

      {sessionId && !result && gameKey === 'spelling-game' && (
        <Card>
          <p className="text-center text-lg font-bold">{ar ? `اكتب الكلمة (${challenge?.wordLength ?? ''} أحرف):` : `Write the word (${challenge?.wordLength ?? ''} letters):`}</p>
          <input value={spellingText} onChange={(e) => setSpellingText(e.target.value)} placeholder="✍️ …"
            className="mt-3 w-full rounded-xl border-2 border-sand bg-white px-4 py-4 text-center text-2xl font-bold" aria-label={ar ? 'الكلمة' : 'Word'} />
          <div className="mt-4">
            <BigButton tone="leaf" disabled={!spellingText.trim() || busy} onClick={() => complete({ formedWord: spellingText })}>{ar ? 'تحقق من الكلمة' : 'Check word'}</BigButton>
          </div>
        </Card>
      )}

      {sessionId && !result && gameKey === 'puzzle-game' && (
        <Card>
          <p className="text-center font-bold">{ar ? 'اضغط الصور بالترتيب الصحيح لقصة اليوم:' : 'Tap the pictures in the right story order:'}</p>
          <div className="mt-3 flex h-16 items-center justify-center gap-2 rounded-2xl bg-cream text-4xl" aria-live="polite">
            {puzzleOrder.length ? puzzleItems.filter((it: any) => puzzleOrder.includes(it.id)).sort((a: any, b: any) => puzzleOrder.indexOf(a.id) - puzzleOrder.indexOf(b.id)).map((it: any) => <span key={it.id}>{it.emoji}</span>) : '……'}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {puzzleItems.map((it: any) => (
              <button key={it.id} disabled={puzzleOrder.includes(it.id)}
                onClick={() => setPuzzleOrder((o) => [...o, it.id])}
                className={`h-16 w-16 rounded-2xl text-4xl ${puzzleOrder.includes(it.id) ? 'bg-gray-200' : 'bg-white border-2 border-sand hover:bg-cream'}`}>{it.emoji}</button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <BigButton tone="ghost" onClick={() => setPuzzleOrder([])}>{ar ? 'إعادة' : 'Reset'}</BigButton>
            <BigButton tone="leaf" disabled={busy || puzzleOrder.length !== puzzleItems.length} onClick={() => complete({ selectedOrder: puzzleOrder })}>{ar ? 'تحقق من الترتيب' : 'Check order'}</BigButton>
          </div>
        </Card>
      )}

      {result && (
        <Card className="text-center">
          <div className="text-6xl" aria-hidden>{result.score >= 80 ? '🏆' : '⭐'}</div>
          <h2 className="mt-2 text-2xl font-extrabold text-grape">{t('score')}: {result.score}/100</h2>
          <p className="mt-1 font-bold">+{result.xpEarned} {t('xp')} ✨</p>
          {(gameKey === 'word-builder' || gameKey === 'spelling-game') && result.result?.expectedWord && (
            <p className="mt-2">{result.correct ? t('correct') : `${t('wrong')} ${ar ? 'الكلمة الصحيحة هي:' : 'The word was:'} ${result.result.expectedWord}`}</p>
          )}
          <div className="mx-auto mt-4 grid max-w-md gap-2">
            <BigButton onClick={start}>{ar ? 'العب مرة أخرى' : 'Play again'}</BigButton>
            <BigButton tone="ghost" onClick={() => router.push('/games')}>{ar ? 'كل الألعاب' : 'All games'}</BigButton>
          </div>
        </Card>
      )}
    </div>
  );
}
