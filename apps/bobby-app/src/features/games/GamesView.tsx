import { useEffect, useState } from 'react';
import { db } from '../../database/db';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound, playErrorSound, playSuccessChime } from '../../utils/sound';
import type { GameResult } from '../../types/models';

type GameKey =
  | 'memory'
  | 'words'
  | 'alphabet'
  | 'math'
  | 'shapes'
  | 'animals'
  | 'spelling'
  | 'puzzle'
  | 'vocabulary'
  | 'reading';

type Difficulty = 'easy' | 'medium' | 'hard';

const MEMORY_EMOJIS = ['🦁', '🐭', '🦉', '🚀', '🪐', '🌟'];

const GAMES_META: { id: GameKey; icon: string; ar: string; en: string; descAr: string; descEn: string }[] = [
  { id: 'memory', icon: '🃏', ar: 'بطاقات الذاكرة', en: 'Memory Cards', descAr: 'طابق البطاقات المتشابهة!', descEn: 'Match identical pairs!' },
  { id: 'words', icon: '🔤', ar: 'مطابقة الكلمات', en: 'Word Matching', descAr: 'صل الكلمة العربية بمعناها الإنجليزي.', descEn: 'Match Arabic words to English.' },
  { id: 'alphabet', icon: '🔡', ar: 'لعبة الحروف', en: 'Alphabet Game', descAr: 'اختر الحرف الأول الصحيح للكلمة!', descEn: 'Pick the starting letter!' },
  { id: 'math', icon: '🧮', ar: 'تحدي الحساب', en: 'Math Challenge', descAr: 'حل المسائل الحسابية واكسب النقاط!', descEn: 'Solve math problems!' },
  { id: 'shapes', icon: '🔺', ar: 'الأشكال الهندسية', en: 'Shape Recognition', descAr: 'تعرّف على الشكل المطلوب.', descEn: 'Identify the requested shape.' },
  { id: 'animals', icon: '🐾', ar: 'تحدي الحيوانات', en: 'Animal Recognition', descAr: 'خمن الحيوان من الوصف أو الصوت!', descEn: 'Guess the animal from the clue!' },
  { id: 'spelling', icon: '✏️', ar: 'لعبة التهجئة', en: 'Spelling Game', descAr: 'رتب الحروف لتكوين الكلمة الصحيحة.', descEn: 'Arrange letters to spell the word.' },
  { id: 'puzzle', icon: '🧩', ar: 'لغز ترتيب الجملة', en: 'Puzzle Game', descAr: 'رتب الكلمات لتكوين جملة مفيدة.', descEn: 'Arrange words into a full sentence.' },
  { id: 'vocabulary', icon: '📚', ar: 'بناء المفردات', en: 'Vocabulary Builder', descAr: 'اختر المرادف أو المعنى الصحيح.', descEn: 'Choose the right meaning.' },
  { id: 'reading', icon: '📖', ar: 'تحدي القراءة', en: 'Reading Challenge', descAr: 'اقرأ الجملة القصيرة وأجب عن السؤال.', descEn: 'Read the short text & answer.' },
];

export default function GamesView() {
  const { lang, activeChild, refreshChild } = useAppStore();
  const ar = lang === 'ar';
  const [tab, setTab] = useState<GameKey>('memory');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [history, setHistory] = useState<GameResult[]>([]);
  const [feedback, setFeedback] = useState('');

  // 1. Memory
  const [cards, setCards] = useState<string[]>(() => [...MEMORY_EMOJIS, ...MEMORY_EMOJIS].sort(() => Math.random() - 0.5));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [memMoves, setMemMoves] = useState(0);

  // 2. Word matching
  const wordPairs = [
    { ar: 'أسد', en: 'Lion' },
    { ar: 'فأر', en: 'Mouse' },
    { ar: 'بومة', en: 'Owl' },
    { ar: 'قمر', en: 'Moon' },
  ];
  const [selectedAr, setSelectedAr] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);

  // 4. Math
  const maxNum = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 25 : 50;
  const [mathA, setMathA] = useState(() => Math.floor(Math.random() * maxNum) + 1);
  const [mathB, setMathB] = useState(() => Math.floor(Math.random() * maxNum) + 1);
  const [mathInput, setMathInput] = useState('');
  const [mathScore, setMathScore] = useState(0);

  // 7. Spelling
  const spellingTarget = ar ? ['أ', 'س', 'د'] : ['O', 'W', 'L'];
  const [spellingBuilt, setSpellingBuilt] = useState<string[]>([]);

  // 8. Puzzle sentence
  const puzzleWords = ar ? ['الأسد', 'والفأر', 'صديقان'] : ['Bobby', 'loves', 'reading'];
  const [puzzleBuilt, setPuzzleBuilt] = useState<string[]>([]);

  const loadHistory = () => {
    if (activeChild) {
      db.gameResults.where('childId').equals(activeChild.id).reverse().limit(5).toArray().then(setHistory);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [activeChild]);

  const recordWin = async (gameKey: GameKey, score: number, points = 20) => {
    playSuccessChime();
    setFeedback(ar ? `رائع! فزت وحصلت على ${points} نقطة 🎉` : `Awesome! You won ${points} points 🎉`);
    if (!activeChild) return;
    await db.gameResults.add({
      id: `game_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      childId: activeChild.id,
      gameKey,
      difficulty,
      score,
      pointsAwarded: points,
      durationSeconds: 30,
      completedAt: Date.now(),
    });
    await awardPointsAndCheckAchievements(activeChild.id, points, 'first_game');
    await refreshChild();
    loadHistory();
  };

  const checkChoice = (gameKey: GameKey, correct: boolean) => {
    if (correct) {
      void recordWin(gameKey, 100, 15);
    } else {
      playErrorSound();
      setFeedback(ar ? 'حاول مرة أخرى 💪' : 'Try again 💪');
    }
  };

  const activeMeta = GAMES_META.find((g) => g.id === tab)!;

  return (
    <div className="space-y-6">
      {/* 10 Games Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {GAMES_META.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playClickSound();
                setTab(g.id);
                setFeedback('');
              }}
              className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
                tab === g.id ? 'bg-sky-500 text-white shadow' : 'bg-white text-slate-700 hover:bg-sky-50'
              }`}
            >
              {g.icon} {ar ? g.ar : g.en}
            </button>
          ))}
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold"
          aria-label="Difficulty"
        >
          <option value="easy">{ar ? 'سهل' : 'Easy'}</option>
          <option value="medium">{ar ? 'متوسط' : 'Medium'}</option>
          <option value="hard">{ar ? 'صعب' : 'Hard'}</option>
        </select>
      </div>

      {/* Game Stage */}
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            {activeMeta.icon} {ar ? activeMeta.ar : activeMeta.en}
          </h2>
          <p className="text-xs text-slate-500">{ar ? activeMeta.descAr : activeMeta.descEn}</p>
        </div>

        {feedback && (
          <div className="mb-4 rounded-2xl bg-amber-50 p-3 text-center text-sm font-bold text-amber-800">{feedback}</div>
        )}

        {tab === 'memory' && (
          <div>
            <div className="mb-3 flex justify-between text-xs font-bold text-slate-600">
              <span>{ar ? `المحاولات: ${memMoves}` : `Moves: ${memMoves}`}</span>
              <button
                type="button"
                onClick={() => {
                  setCards([...MEMORY_EMOJIS, ...MEMORY_EMOJIS].sort(() => Math.random() - 0.5));
                  setFlipped([]);
                  setMatched([]);
                  setMemMoves(0);
                  setFeedback('');
                }}
                className="rounded-lg bg-slate-100 px-3 py-1"
              >
                {ar ? 'إعادة' : 'Reset'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cards.map((emoji, idx) => {
                const show = flipped.includes(idx) || matched.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (flipped.includes(idx) || matched.includes(idx) || flipped.length === 2) return;
                      const next = [...flipped, idx];
                      setFlipped(next);
                      if (next.length === 2) {
                        setMemMoves((m) => m + 1);
                        if (cards[next[0]] === cards[next[1]]) {
                          const nextMatched = [...matched, next[0], next[1]];
                          setMatched(nextMatched);
                          setFlipped([]);
                          if (nextMatched.length === cards.length) void recordWin('memory', 100, 20);
                        } else {
                          setTimeout(() => setFlipped([]), 650);
                        }
                      }
                    }}
                    className={`flex h-20 items-center justify-center rounded-2xl text-3xl font-bold transition ${
                      show ? 'bg-amber-100' : 'bg-sky-500 text-white hover:bg-sky-600'
                    }`}
                  >
                    {show ? emoji : '❓'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'words' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              {wordPairs.map((p) => (
                <button
                  key={p.ar}
                  type="button"
                  disabled={matchedWords.includes(p.ar)}
                  onClick={() => setSelectedAr(p.ar)}
                  className={`w-full rounded-xl p-3 font-bold ${
                    matchedWords.includes(p.ar) ? 'bg-emerald-100 text-emerald-700' : selectedAr === p.ar ? 'bg-purple-600 text-white' : 'bg-slate-100'
                  }`}
                >
                  {p.ar}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {wordPairs.map((p) => (
                <button
                  key={p.en}
                  type="button"
                  disabled={matchedWords.includes(p.ar)}
                  onClick={() => {
                    if (!selectedAr) return;
                    const pair = wordPairs.find((x) => x.ar === selectedAr && x.en === p.en);
                    if (pair) {
                      const next = [...matchedWords, pair.ar];
                      setMatchedWords(next);
                      setSelectedAr(null);
                      if (next.length === wordPairs.length) void recordWin('words', 100, 20);
                    } else {
                      playErrorSound();
                      setSelectedAr(null);
                    }
                  }}
                  className={`w-full rounded-xl p-3 font-bold ${matchedWords.includes(p.ar) ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-50 hover:bg-amber-100'}`}
                >
                  {p.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'alphabet' && (
          <div className="space-y-4 text-center">
            <div className="text-5xl">🦁</div>
            <p className="font-bold text-slate-800">{ar ? 'ما هو الحرف الأول من كلمة «أسد»؟' : 'What is the first letter of "Lion"?'}</p>
            <div className="flex justify-center gap-3">
              {(ar ? ['أ', 'ب', 'ت', 'ث'] : ['L', 'M', 'O', 'S']).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => checkChoice('alphabet', ch === (ar ? 'أ' : 'L'))}
                  className="h-14 w-14 rounded-2xl bg-purple-100 text-xl font-black text-purple-700 hover:bg-purple-200"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'math' && (
          <div className="text-center">
            <div className="text-sm font-bold text-sky-600">{ar ? `النقاط: ${mathScore}` : `Score: ${mathScore}`}</div>
            <div className="my-5 text-4xl font-black">{mathA} + {mathB} = ?</div>
            <div className="mx-auto flex max-w-xs gap-2">
              <input
                type="number"
                value={mathInput}
                onChange={(e) => setMathInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-center text-lg font-bold"
              />
              <button
                type="button"
                onClick={() => {
                  if (Number(mathInput) === mathA + mathB) {
                    const next = mathScore + 10;
                    setMathScore(next);
                    setMathA(Math.floor(Math.random() * maxNum) + 1);
                    setMathB(Math.floor(Math.random() * maxNum) + 1);
                    setMathInput('');
                    void recordWin('math', next, 15);
                  } else {
                    playErrorSound();
                    setFeedback(ar ? 'حاول مرة أخرى 💪' : 'Try again 💪');
                  }
                }}
                className="rounded-xl bg-sky-500 px-5 py-2 font-bold text-white"
              >
                {ar ? 'تحقق' : 'Check'}
              </button>
            </div>
          </div>
        )}

        {tab === 'shapes' && (
          <div className="space-y-4 text-center">
            <p className="font-bold text-slate-800">{ar ? 'اختر الشكل الذي له 3 أضلاع (المثلث):' : 'Pick the Triangle (3 sides):'}</p>
            <div className="flex justify-center gap-4">
              {[
                { key: 'circle', icon: '⚪' },
                { key: 'triangle', icon: '🔺' },
                { key: 'square', icon: '🟦' },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => checkChoice('shapes', s.key === 'triangle')}
                  className="rounded-2xl bg-slate-100 px-6 py-4 text-4xl hover:bg-amber-100"
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'animals' && (
          <div className="space-y-4 text-center">
            <p className="font-bold text-slate-800">
              {ar ? 'حيوان طائر ليلي ذكي وهو شعار مكتبتنا، من هو؟' : 'A wise nocturnal bird that is our library mascot — who is it?'}
            </p>
            <div className="flex justify-center gap-4">
              {[
                { key: 'owl', icon: '🦉', label: ar ? 'البومة' : 'Owl' },
                { key: 'fish', icon: '🐟', label: ar ? 'السمكة' : 'Fish' },
                { key: 'camel', icon: '🐪', label: ar ? 'الجمل' : 'Camel' },
              ].map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => checkChoice('animals', a.key === 'owl')}
                  className="rounded-2xl bg-emerald-50 px-5 py-3 text-lg font-bold hover:bg-emerald-100"
                >
                  {a.icon} {a.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'spelling' && (
          <div className="space-y-4 text-center">
            <p className="font-bold text-slate-800">{ar ? 'رتب الحروف لتكوين كلمة «أسد»:' : 'Spell the word "OWL":'}</p>
            <div className="min-h-[44px] text-2xl font-black text-purple-700">{spellingBuilt.join(' ')}</div>
            <div className="flex justify-center gap-2">
              {[...spellingTarget].reverse().map((ch, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const next = [...spellingBuilt, ch];
                    setSpellingBuilt(next);
                    if (next.length === spellingTarget.length) {
                      const ok = next.join('') === spellingTarget.join('');
                      checkChoice('spelling', ok);
                      if (!ok) setSpellingBuilt([]);
                    }
                  }}
                  className="h-12 w-12 rounded-xl bg-amber-100 text-lg font-bold"
                >
                  {ch}
                </button>
              ))}
              <button type="button" onClick={() => setSpellingBuilt([])} className="rounded-xl bg-slate-100 px-3 text-xs font-bold">
                {ar ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
        )}

        {tab === 'puzzle' && (
          <div className="space-y-4 text-center">
            <p className="font-bold text-slate-800">{ar ? 'رتب الكلمات لتكوين الجملة الصحيحة:' : 'Arrange words into a sentence:'}</p>
            <div className="min-h-[40px] rounded-xl bg-slate-50 p-3 font-bold text-sky-700">{puzzleBuilt.join(' ')}</div>
            <div className="flex justify-center gap-2">
              {[...puzzleWords].reverse().map((w, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const next = [...puzzleBuilt, w];
                    setPuzzleBuilt(next);
                    if (next.length === puzzleWords.length) {
                      const ok = next.join(' ') === puzzleWords.join(' ');
                      checkChoice('puzzle', ok);
                      if (!ok) setPuzzleBuilt([]);
                    }
                  }}
                  className="rounded-xl bg-sky-100 px-4 py-2 font-bold text-sky-800"
                >
                  {w}
                </button>
              ))}
              <button type="button" onClick={() => setPuzzleBuilt([])} className="rounded-xl bg-slate-100 px-3 text-xs font-bold">
                {ar ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
        )}

        {tab === 'vocabulary' && (
          <div className="space-y-4 text-center">
            <p className="font-bold text-slate-800">{ar ? 'ما معنى كلمة «الشجاع»؟' : 'What does "Courageous" mean?'}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {(ar ? ['الجريء الذي لا يخاف', 'النائم كثيرًا', 'الغاضب دائمًا'] : ['Brave and fearless', 'Always sleepy', 'Very small']).map(
                (opt, i) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => checkChoice('vocabulary', i === 0)}
                    className="rounded-xl bg-purple-50 px-4 py-2.5 text-sm font-bold text-purple-800 hover:bg-purple-100"
                  >
                    {opt}
                  </button>
                ),
              )}
            </div>
          </div>
        )}

        {tab === 'reading' && (
          <div className="space-y-4 text-center">
            <p className="rounded-2xl bg-amber-50 p-4 text-base font-medium text-slate-800">
              {ar
                ? '«في صباح يوم مشمس، انطلق بوبي إلى القمر ليكتشف أن القمر يعكس ضوء الشمس.»'
                : '"On a sunny morning, Bobby flew to the Moon and discovered it reflects sunlight."'}
            </p>
            <p className="font-bold">{ar ? 'متى انطلق بوبي في رحلته؟' : 'When did Bobby start his trip?'}</p>
            <div className="flex justify-center gap-3">
              {(ar ? ['في صباح مشمس', 'في منتصف الليل', 'في الشتاء'] : ['On a sunny morning', 'At midnight', 'In winter']).map(
                (opt, i) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => checkChoice('reading', i === 0)}
                    className="rounded-xl bg-orange-50 px-4 py-2 text-sm font-bold text-orange-800 hover:bg-orange-100"
                  >
                    {opt}
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recent Game History from IndexedDB */}
      {history.length > 0 && (
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-extrabold text-slate-800">🏅 {ar ? 'آخر نتائج الألعاب (IndexedDB)' : 'Recent Game History'}</h3>
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-xs font-bold">
                <span>{h.gameKey} ({h.difficulty})</span>
                <span className="text-emerald-600">+{h.pointsAwarded} ⭐</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
