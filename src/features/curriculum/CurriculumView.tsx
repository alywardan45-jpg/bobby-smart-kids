// المناهج الدراسية — curriculum platform Phase 1 (lazy route 'curriculum').
// Child mode by default; teacher/admin behind a local PIN; parent tab shows
// progress. Content comes from curriculumIndex.ts + grade1Content.ts and is
// normalised defensively, so shape drift in those files degrades gracefully.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BobbyMascot } from '../../components/ui';
import { BobbyCelebration, BobbyGuide } from '../bobby-character/BobbyGuide';
import { db } from '../../database/db';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { hashPin, isValidPinFormat, verifyPin } from '../../security/pin';
import { useAppStore } from '../../store/useAppStore';
import { speakText, stopSpeaking } from '../../utils/speak';
import { playClickSound, playErrorSound, playSuccessChime } from '../../utils/sound';
import { CURRICULUM_INDEX } from './curriculumIndex';
import {
  attemptsToCsv,
  canSeeModelAnswers,
  canSeeTeacherGuide,
  completeness,
  completionPercent,
  cumulativeGroups,
  effectiveStatus,
  isCumulativeUnlocked,
  isVisibleInMode,
  loadClassList,
  loadCurriculumState,
  loadDraftOverrides,
  loadTeacherPinHash,
  localDateKey,
  normalizeIndex,
  normalizeLessons,
  normalizeQuizzes,
  placementQuestions,
  placementRecommendation,
  recordAttempt,
  saveClassList,
  saveCurriculumState,
  saveDraftOverrides,
  saveTeacherPinHash,
  strengthsWeaknesses,
  synthesizeQuiz,
  weeklySummary,
} from './curriculumLogic';
import {
  GRADE_LABELS,
  SUBJECT_LABELS,
  gradeLabel,
  subjectLabel,
  termLabel,
  type AttemptKind,
  type AttemptRecord,
  type ClassChild,
  type CurriculumMode,
  type CurriculumState,
  type LessonStatus,
  type NormalizedLesson,
  type NormalizedQuestion,
  type NormalizedQuiz,
} from './types';

const INDEX = normalizeIndex(CURRICULUM_INDEX ?? []);

// Lesson content is code-split per grade band and loaded on demand:
// KG (kg1+kg2) and Grade 1 chunks load only when that grade is opened
// (both load for teacher/admin views that span grades).
interface LoadedContent {
  lessons: NormalizedLesson[];
  cumulative: NormalizedQuiz[];
  unit: NormalizedQuiz[];
}
const EMPTY_CONTENT: LoadedContent = { lessons: [], cumulative: [], unit: [] };

async function loadGradeContent(band: 'kg' | 'g1'): Promise<LoadedContent> {
  if (band === 'kg') {
    const m = await import('./kgAll');
    return {
      lessons: normalizeLessons(m.ALL_KG_LESSONS ?? []),
      cumulative: normalizeQuizzes(m.KG_CUMULATIVE_QUIZZES ?? []),
      unit: normalizeQuizzes(m.KG_UNIT_QUIZZES ?? []),
    };
  }
  const m = await import('./grade1All');
  return {
    lessons: normalizeLessons(m.ALL_GRADE1_LESSONS ?? []),
    cumulative: normalizeQuizzes(m.ALL_CUMULATIVE_QUIZZES ?? []),
    unit: normalizeQuizzes(m.ALL_UNIT_QUIZZES ?? []),
  };
}

const GRADE_ORDER = ['kg1', 'kg2', 'pre', '1', '2', '3', '4', '5', '6', 'nursery'];
const SUBJECT_ORDER = ['arabic', 'math', 'english', 'science', 'social', 'religion', 'art'];

type Tab = 'browse' | 'nursery' | 'placement' | 'certificates' | 'parent' | 'teacher' | 'admin';

// --- Nursery hub data (original tap-to-hear cards) ---------------------------

interface NurseryCard { emoji: string; ar: string; en: string }
interface NurseryTopic { id: string; emoji: string; ar: string; en: string; cards: NurseryCard[] }

const NURSERY_TOPICS: NurseryTopic[] = [
  { id: 'colors', emoji: '🎨', ar: 'الألوان', en: 'Colors', cards: [
    { emoji: '🔴', ar: 'أحمر', en: 'Red' }, { emoji: '🔵', ar: 'أزرق', en: 'Blue' },
    { emoji: '🟢', ar: 'أخضر', en: 'Green' }, { emoji: '🟡', ar: 'أصفر', en: 'Yellow' },
    { emoji: '🟠', ar: 'برتقالي', en: 'Orange' }, { emoji: '🟣', ar: 'بنفسجي', en: 'Purple' },
    { emoji: '⚪', ar: 'أبيض', en: 'White' }, { emoji: '⚫', ar: 'أسود', en: 'Black' } ] },
  { id: 'shapes', emoji: '🔷', ar: 'الأشكال', en: 'Shapes', cards: [
    { emoji: '⭕', ar: 'دائرة', en: 'Circle' }, { emoji: '⬛', ar: 'مربع', en: 'Square' },
    { emoji: '🔺', ar: 'مثلث', en: 'Triangle' }, { emoji: '▬', ar: 'مستطيل', en: 'Rectangle' },
    { emoji: '⭐', ar: 'نجمة', en: 'Star' }, { emoji: '❤️', ar: 'قلب', en: 'Heart' } ] },
  { id: 'animals', emoji: '🦁', ar: 'الحيوانات', en: 'Animals', cards: [
    { emoji: '🦁', ar: 'أسد', en: 'Lion' }, { emoji: '🐘', ar: 'فيل', en: 'Elephant' },
    { emoji: '🐰', ar: 'أرنب', en: 'Rabbit' }, { emoji: '🐱', ar: 'قطة', en: 'Cat' },
    { emoji: '🐶', ar: 'كلب', en: 'Dog' }, { emoji: '🦆', ar: 'بطة', en: 'Duck' },
    { emoji: '🐴', ar: 'حصان', en: 'Horse' }, { emoji: '🐢', ar: 'سلحفاة', en: 'Turtle' } ] },
  { id: 'fruits', emoji: '🍎', ar: 'الفواكه', en: 'Fruits', cards: [
    { emoji: '🍎', ar: 'تفاحة', en: 'Apple' }, { emoji: '🍌', ar: 'موزة', en: 'Banana' },
    { emoji: '🍊', ar: 'برتقالة', en: 'Orange' }, { emoji: '🍇', ar: 'عنب', en: 'Grapes' },
    { emoji: '🍓', ar: 'فراولة', en: 'Strawberry' }, { emoji: '🍉', ar: 'بطيخ', en: 'Watermelon' } ] },
  { id: 'family', emoji: '👨‍👩‍👧', ar: 'العائلة', en: 'Family', cards: [
    { emoji: '👨', ar: 'بابا', en: 'Dad' }, { emoji: '👩', ar: 'ماما', en: 'Mum' },
    { emoji: '👦', ar: 'أخ', en: 'Brother' }, { emoji: '👧', ar: 'أخت', en: 'Sister' },
    { emoji: '👴', ar: 'جدو', en: 'Grandpa' }, { emoji: '👵', ar: 'تيتة', en: 'Grandma' } ] },
  { id: 'body', emoji: '🧍', ar: 'أجزاء الجسم', en: 'Body', cards: [
    { emoji: '👀', ar: 'عين', en: 'Eye' }, { emoji: '👂', ar: 'أذن', en: 'Ear' },
    { emoji: '👃', ar: 'أنف', en: 'Nose' }, { emoji: '👄', ar: 'فم', en: 'Mouth' },
    { emoji: '✋', ar: 'يد', en: 'Hand' }, { emoji: '🦶', ar: 'قدم', en: 'Foot' } ] },
  { id: 'transport', emoji: '🚗', ar: 'وسائل المواصلات', en: 'Transport', cards: [
    { emoji: '🚗', ar: 'سيارة', en: 'Car' }, { emoji: '🚌', ar: 'أتوبيس', en: 'Bus' },
    { emoji: '🚆', ar: 'قطار', en: 'Train' }, { emoji: '✈️', ar: 'طائرة', en: 'Plane' },
    { emoji: '🚲', ar: 'دراجة', en: 'Bicycle' }, { emoji: '🚢', ar: 'سفينة', en: 'Ship' } ] },
  { id: 'days', emoji: '📅', ar: 'أيام الأسبوع', en: 'Days', cards: [
    { emoji: '🌞', ar: 'السبت', en: 'Saturday' }, { emoji: '🌞', ar: 'الأحد', en: 'Sunday' },
    { emoji: '🌞', ar: 'الاثنين', en: 'Monday' }, { emoji: '🌞', ar: 'الثلاثاء', en: 'Tuesday' },
    { emoji: '🌞', ar: 'الأربعاء', en: 'Wednesday' }, { emoji: '🌞', ar: 'الخميس', en: 'Thursday' },
    { emoji: '🌞', ar: 'الجمعة', en: 'Friday' } ] },
  { id: 'months', emoji: '🗓️', ar: 'الشهور', en: 'Months', cards: [
    { emoji: '❄️', ar: 'يناير', en: 'January' }, { emoji: '🌱', ar: 'مارس', en: 'March' },
    { emoji: '🌸', ar: 'أبريل', en: 'April' }, { emoji: '☀️', ar: 'يونيو', en: 'June' },
    { emoji: '🍂', ar: 'سبتمبر', en: 'September' }, { emoji: '🎄', ar: 'ديسمبر', en: 'December' } ] },
  { id: 'seasons', emoji: '🍂', ar: 'الفصول', en: 'Seasons', cards: [
    { emoji: '🌸', ar: 'الربيع', en: 'Spring' }, { emoji: '☀️', ar: 'الصيف', en: 'Summer' },
    { emoji: '🍂', ar: 'الخريف', en: 'Autumn' }, { emoji: '❄️', ar: 'الشتاء', en: 'Winter' } ] },
  { id: 'spatial', emoji: '🧭', ar: 'المكان والاتجاهات', en: 'Position', cards: [
    { emoji: '⬆️', ar: 'فوق', en: 'Above' }, { emoji: '⬇️', ar: 'تحت', en: 'Below' },
    { emoji: '⬅️', ar: 'يسار', en: 'Left' }, { emoji: '➡️', ar: 'يمين', en: 'Right' },
    { emoji: '📦', ar: 'داخل', en: 'Inside' }, { emoji: '🚪', ar: 'خارج', en: 'Outside' },
    { emoji: '🪑', ar: 'بجانب', en: 'Beside' }, { emoji: '🎒', ar: 'خلف', en: 'Behind' } ] },
  { id: 'compare', emoji: '⚖️', ar: 'المقارنة', en: 'Comparing', cards: [
    { emoji: '🐘', ar: 'كبير', en: 'Big' }, { emoji: '🐭', ar: 'صغير', en: 'Small' },
    { emoji: '🦒', ar: 'طويل', en: 'Tall' }, { emoji: '🐢', ar: 'قصير', en: 'Short' },
    { emoji: '🍯', ar: 'ممتلئ', en: 'Full' }, { emoji: '🥛', ar: 'فارغ', en: 'Empty' },
    { emoji: '🏋️', ar: 'ثقيل', en: 'Heavy' }, { emoji: '🪶', ar: 'خفيف', en: 'Light' } ] },
];

// --- Placement fallback questions (original, used only to top up to 6–8) -----

const q = (
  id: string, promptAr: string, promptEn: string,
  optionsAr: string[], optionsEn: string[], correctIndex: number, skill: string,
): NormalizedQuestion => ({
  id, promptAr, promptEn, optionsAr, optionsEn, correctIndex,
  explanationAr: `الإجابة الصحيحة: ${optionsAr[correctIndex]}`,
  explanationEn: `The correct answer is: ${optionsEn[correctIndex]}`,
  skill,
});

const PLACEMENT_FALLBACK: Record<string, NormalizedQuestion[]> = {
  arabic: [
    q('pf-ar-1', 'ما الحرف الأول في كلمة «أسد»؟', 'First letter of "asad" (lion)?', ['أ', 'ب', 'م'], ['Alif', 'Ba', 'Meem'], 0, 'الحروف'),
    q('pf-ar-2', 'أي كلمة تبدأ بحرف الباء؟', 'Which word starts with Ba?', ['باب', 'ماما', 'رجل'], ['Bab (door)', 'Mama', 'Rajul (man)'], 0, 'الحروف'),
    q('pf-ar-3', 'كم عدد حروف كلمة «قلم»؟', 'How many letters in "qalam"?', ['٢', '٣', '٤'], ['2', '3', '4'], 1, 'الكلمات'),
    q('pf-ar-4', 'ما الحرف الأخير في كلمة «كتاب»؟', 'Last letter of "kitab"?', ['ك', 'ت', 'ب'], ['Kaf', 'Ta', 'Ba'], 2, 'الحروف'),
    q('pf-ar-5', 'أي كلمة تعني عكس «كبير»؟', 'Opposite of "big"?', ['صغير', 'طويل', 'سريع'], ['Small', 'Tall', 'Fast'], 0, 'المفردات'),
    q('pf-ar-6', 'رتّب: «أنا … المدرسة» أكمل بكلمة مناسبة', 'Complete: "I … school"', ['أحب', 'أكل', 'أشرب'], ['love', 'eat', 'drink'], 0, 'الجمل'),
    q('pf-ar-7', 'ما جمع كلمة «ولد»؟', 'Plural of "walad" (boy)?', ['أولاد', 'ولدان', 'والد'], ['Awlad', 'Waladan', 'Walid'], 0, 'المفردات'),
    q('pf-ar-8', 'أي حرف يأتي بعد حرف التاء في الأبجدية؟', 'Letter after Ta?', ['ث', 'ب', 'ج'], ['Tha', 'Ba', 'Jeem'], 0, 'الحروف'),
  ],
  math: [
    q('pf-ma-1', 'ما العدد الذي يأتي بعد ٤؟', 'Number after 4?', ['٣', '٥', '٦'], ['3', '5', '6'], 1, 'الأعداد'),
    q('pf-ma-2', '٢ + ٣ = ؟', '2 + 3 = ?', ['٤', '٥', '٦'], ['4', '5', '6'], 1, 'الجمع'),
    q('pf-ma-3', 'أي عدد أكبر؟', 'Which number is bigger?', ['٧', '٩', '٥'], ['7', '9', '5'], 1, 'المقارنة'),
    q('pf-ma-4', '٥ − ٢ = ؟', '5 − 2 = ?', ['٢', '٣', '٤'], ['2', '3', '4'], 1, 'الطرح'),
    q('pf-ma-5', 'كم تفاحة؟ 🍎🍎🍎🍎', 'How many apples? 🍎🍎🍎🍎', ['٣', '٤', '٥'], ['3', '4', '5'], 1, 'العد'),
    q('pf-ma-6', 'ما العدد قبل ١٠؟', 'Number before 10?', ['٩', '٨', '١١'], ['9', '8', '11'], 0, 'الأعداد'),
    q('pf-ma-7', '٣ + ٣ = ؟', '3 + 3 = ?', ['٥', '٦', '٧'], ['5', '6', '7'], 1, 'الجمع'),
    q('pf-ma-8', 'أي شكل له ٣ أضلاع؟', 'Shape with 3 sides?', ['مربع', 'مثلث', 'دائرة'], ['Square', 'Triangle', 'Circle'], 1, 'الأشكال'),
  ],
  english: [
    q('pf-en-1', 'ما معنى كلمة Hello؟', 'What does "Hello" mean?', ['مرحبًا', 'شكرًا', 'وداعًا'], ['Hello', 'Thanks', 'Bye'], 0, 'المفردات'),
    q('pf-en-2', 'أي حرف يبدأ كلمة Cat؟', 'First letter of "Cat"?', ['C', 'B', 'D'], ['C', 'B', 'D'], 0, 'الحروف'),
    q('pf-en-3', 'ما لون السماء؟ Sky is…', 'The sky is…', ['blue', 'red', 'green'], ['blue', 'red', 'green'], 0, 'الألوان'),
    q('pf-en-4', 'كم يعني الرقم three؟', '"three" means…', ['٢', '٣', '٤'], ['2', '3', '4'], 1, 'الأعداد'),
    q('pf-en-5', 'أكمل: I … a boy', 'Complete: I … a boy', ['am', 'is', 'are'], ['am', 'is', 'are'], 0, 'الجمل'),
    q('pf-en-6', 'ما معنى كلمة Book؟', '"Book" means…', ['كتاب', 'قلم', 'باب'], ['Book', 'Pen', 'Door'], 0, 'المفردات'),
    q('pf-en-7', 'الحرف الذي يأتي بعد A هو…', 'Letter after A is…', ['B', 'C', 'D'], ['B', 'C', 'D'], 0, 'الحروف'),
    q('pf-en-8', 'ما عكس كلمة big؟', 'Opposite of "big"?', ['small', 'tall', 'fast'], ['small', 'tall', 'fast'], 0, 'المفردات'),
  ],
};

// --- Shared question runner ----------------------------------------------------
// Model answers are NEVER shown in child mode before submission: correct
// options and explanations render only when canSeeModelAnswers(mode, submitted).

interface RunnerResult { score: number; points: number }

function QuestionRunner({
  title,
  questions,
  ar,
  mode,
  submitLabel,
  onSubmit,
  onDone,
}: {
  title: string;
  questions: NormalizedQuestion[];
  ar: boolean;
  mode: CurriculumMode;
  submitLabel?: string;
  onSubmit: (answers: Record<string, number>) => Promise<RunnerResult>;
  onDone?: () => void;
}) {
  const { lang } = useAppStore();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<RunnerResult | null>(null);
  const [busy, setBusy] = useState(false);
  const showAnswers = canSeeModelAnswers(mode, submitted);
  const allAnswered = questions.length > 0 && questions.every((qq) => answers[qq.id] !== undefined);

  const submit = async () => {
    setBusy(true);
    try {
      const r = await onSubmit(answers);
      setResult(r);
      setSubmitted(true);
      if (r.score >= 50) playSuccessChime();
      else playErrorSound();
    } finally {
      setBusy(false);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <BobbyMascot mood="thinking" size={84} className="mx-auto" />
        <p className="mt-2 font-bold text-slate-600">
          {ar ? 'الأسئلة قيد الإعداد — ارجع قريبًا!' : 'Questions are being prepared — come back soon!'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-3xl bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
      {questions.map((qq, idx) => {
        const opts = ar ? qq.optionsAr : qq.optionsEn;
        const selected = answers[qq.id];
        return (
          <div key={qq.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold leading-8 text-slate-800">
                {idx + 1}. {ar ? qq.promptAr : qq.promptEn}
              </p>
              <button
                type="button"
                aria-label={ar ? 'اسمع السؤال' : 'Hear the question'}
                onClick={() => speakText(ar ? qq.promptAr : qq.promptEn, lang)}
                className="shrink-0 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-extrabold text-purple-700"
              >
                🔊
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {opts.map((opt, optIdx) => {
                const isSelected = selected === optIdx;
                const isCorrect = optIdx === qq.correctIndex;
                let cls = 'bg-white text-slate-700 hover:bg-purple-50';
                if (showAnswers && isCorrect) cls = 'bg-emerald-600 text-white';
                else if (submitted && isSelected) cls = 'bg-rose-500 text-white';
                else if (isSelected) cls = 'bg-purple-600 text-white';
                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={submitted}
                    onClick={() => {
                      playClickSound();
                      setAnswers((a) => ({ ...a, [qq.id]: optIdx }));
                    }}
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${cls}`}
                  >
                    {opt}
                    {showAnswers && isCorrect && !submitted ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
            {submitted && (ar ? qq.explanationAr : qq.explanationEn) && (
              <p className={`mt-2 text-sm font-bold ${selected === qq.correctIndex ? 'text-emerald-700' : 'text-rose-600'}`}>
                {selected === qq.correctIndex ? '✅ ' : '❌ '}
                {ar ? qq.explanationAr : qq.explanationEn}
              </p>
            )}
          </div>
        );
      })}

      {!submitted ? (
        <button
          type="button"
          disabled={!allAnswered || busy}
          onClick={() => void submit()}
          className="rounded-2xl bg-emerald-700 px-6 py-3 font-bold text-white shadow hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? '…' : submitLabel ?? (ar ? 'سلّم الإجابات' : 'Submit answers')}
        </button>
      ) : (
        result && (
          <div className="space-y-4">
            <BobbyGuide moment={result.score >= 50 ? 'correct' : 'wrong'} seed={result.score} />
            {result.score === 100 && (
              <BobbyCelebration seed={title.length} title={ar ? '🎉 نتيجة كاملة!' : '🎉 Perfect score!'} />
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
              <div>
                <div className="text-lg font-extrabold text-emerald-800">
                  {ar ? `نتيجتك: ${result.score}%` : `Your score: ${result.score}%`}{' '}
                  {result.score === 100 ? '🎉' : result.score >= 50 ? '👏' : '💪'}
                </div>
                <div className="text-sm font-semibold text-emerald-700">
                  {result.points > 0
                    ? ar ? `حصلت على ${result.points} نقطة ⭐` : `You earned ${result.points} points ⭐`
                    : ar ? 'النقاط تُمنح مرة واحدة — أحسنت المحاولة!' : 'Points are awarded once — well tried!'}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setAnswers({}); setSubmitted(false); setResult(null); }}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white"
                >
                  {ar ? 'إعادة المحاولة' : 'Retry'}
                </button>
                {onDone && (
                  <button
                    type="button"
                    onClick={onDone}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm"
                  >
                    {ar ? 'تم' : 'Done'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

// --- Teacher PIN gate ------------------------------------------------------------

function TeacherPinGate({ ar, onUnlock }: { ar: boolean; onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hasPin = loadTeacherPinHash().length > 0;

  const submit = async () => {
    setError('');
    if (!isValidPinFormat(pin)) {
      setError(ar ? 'الرمز يجب أن يكون من ٤ إلى ٦ أرقام.' : 'PIN must be 4–6 digits.');
      return;
    }
    setBusy(true);
    try {
      if (!hasPin) {
        if (pin !== confirm) {
          setError(ar ? 'الرمزان غير متطابقين.' : 'PINs do not match.');
          return;
        }
        saveTeacherPinHash(await hashPin(pin));
        onUnlock();
      } else if (await verifyPin(pin, loadTeacherPinHash())) {
        onUnlock();
      } else {
        setError(ar ? 'رمز غير صحيح.' : 'Incorrect PIN.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-3xl bg-white p-6 text-center shadow-sm">
      <BobbyMascot mood="thinking" size={84} className="mx-auto" />
      <h2 className="text-xl font-extrabold text-slate-900">
        🔐 {hasPin ? (ar ? 'وضع المعلم' : 'Teacher mode') : ar ? 'إعداد رمز المعلم' : 'Set teacher PIN'}
      </h2>
      <p className="text-sm font-semibold text-slate-500">
        {hasPin
          ? ar ? 'أدخل رمز المعلم لعرض دليل المعلم والإجابات النموذجية ولوحة الفصل.' : 'Enter the teacher PIN for the guide, model answers and class dashboard.'
          : ar ? 'أول مرة؟ اختر رمزًا من ٤ إلى ٦ أرقام — سيُحفظ على هذا الجهاز فقط.' : 'First time? Choose a 4–6 digit PIN — stored only on this device.'}
      </p>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
        placeholder={ar ? 'الرمز' : 'PIN'}
        aria-label={ar ? 'رمز المعلم' : 'Teacher PIN'}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-center text-lg font-extrabold tracking-widest"
      />
      {!hasPin && (
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder={ar ? 'أعد إدخال الرمز' : 'Confirm PIN'}
          aria-label={ar ? 'تأكيد الرمز' : 'Confirm PIN'}
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-center text-lg font-extrabold tracking-widest"
        />
      )}
      {error && <p role="alert" className="text-sm font-bold text-rose-600">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() => void submit()}
        className="w-full rounded-2xl bg-purple-600 px-6 py-3 font-extrabold text-white shadow hover:bg-purple-700 disabled:opacity-40"
      >
        {hasPin ? (ar ? 'فتح وضع المعلم' : 'Unlock teacher mode') : ar ? 'حفظ الرمز والفتح' : 'Save PIN & unlock'}
      </button>
    </div>
  );
}

// --- Main view -------------------------------------------------------------------

export default function CurriculumView() {
  const { lang, activeChild, refreshChild, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const childId = activeChild?.id ?? 'guest';
  const [tab, setTab] = useState<Tab>('browse');
  const [mode, setMode] = useState<CurriculumMode>('child');
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [grade, setGrade] = useState('1');
  const [content, setContent] = useState<LoadedContent>(EMPTY_CONTENT);
  const loadedBands = useRef<Set<string>>(new Set());
  const ALL_LESSONS = content.lessons;
  const DATA_CUMULATIVE = content.cumulative;
  const DATA_UNIT = content.unit;
  const [subject, setSubject] = useState('arabic');
  const [term, setTerm] = useState('1');
  const [state, setState] = useState<CurriculumState>(() => loadCurriculumState(childId));
  const [draftOverrides, setDraftOverrides] = useState<Record<string, LessonStatus>>(() => loadDraftOverrides());
  const [activeLesson, setActiveLesson] = useState<NormalizedLesson | null>(null);
  const [phase, setPhase] = useState<'explain' | 'exercises' | 'quiz'>('explain');
  const [activeQuiz, setActiveQuiz] = useState<{ quiz: NormalizedQuiz; kind: AttemptKind } | null>(null);
  const [placementSubject, setPlacementSubject] = useState<string | null>(null);
  const [nurseryTopic, setNurseryTopic] = useState<NurseryTopic | null>(null);
  const [nurseryTapped, setNurseryTapped] = useState<Record<string, boolean>>({});
  const [certAttempt, setCertAttempt] = useState<AttemptRecord | null>(null);
  const [classList, setClassList] = useState<ClassChild[]>(() => loadClassList());
  const [appChildren, setAppChildren] = useState<{ id: string; name: string }[]>([]);
  const [newChildName, setNewChildName] = useState('');
  const [newChildGrade, setNewChildGrade] = useState('1');
  const [teacherLessonId, setTeacherLessonId] = useState('');
  const [printReport, setPrintReport] = useState(false);

  useEffect(() => {
    setState(loadCurriculumState(childId));
  }, [childId]);

  useEffect(() => {
    const bands: Array<'kg' | 'g1'> =
      tab === 'teacher' || tab === 'admin'
        ? ['kg', 'g1']
        : grade === 'kg1' || grade === 'kg2'
          ? ['kg']
          : grade === '1'
            ? ['g1']
            : [];
    for (const band of bands) {
      if (loadedBands.current.has(band)) continue;
      loadedBands.current.add(band);
      loadGradeContent(band)
        .then((loaded) =>
          setContent((prev) => ({
            lessons: [...prev.lessons, ...loaded.lessons.filter((l) => !prev.lessons.some((p) => p.id === l.id))],
            cumulative: [...prev.cumulative, ...loaded.cumulative.filter((q) => !prev.cumulative.some((p) => p.id === q.id))],
            unit: [...prev.unit, ...loaded.unit.filter((q) => !prev.unit.some((p) => p.id === q.id))],
          })),
        )
        .catch(() => loadedBands.current.delete(band));
    }
  }, [grade, tab]);

  useEffect(() => {
    db.children.toArray().then((rows) => setAppChildren(rows.map((c) => ({ id: c.id, name: c.name })))).catch(() => undefined);
  }, []);

  useEffect(() => () => stopSpeaking(), []);

  const persist = (next: CurriculumState) => {
    setState(next);
    saveCurriculumState(childId, next);
  };

  const award = async (points: number) => {
    if (points > 0 && activeChild) {
      await awardPointsAndCheckAchievements(activeChild.id, points);
      await refreshChild();
    }
  };

  /** Grade, record (points-once) and award through the rewards engine. */
  const submitAttempt = async (
    kind: AttemptKind,
    refId: string,
    titleAr: string,
    meta: { grade: string; subject: string; term: string; unit: string },
    questions: NormalizedQuestion[],
    rewardPoints: number,
    answers: Record<string, number>,
  ): Promise<RunnerResult & { attempt: AttemptRecord }> => {
    const { state: next, attempt, points } = recordAttempt(state, {
      childId, kind, refId, titleAr, ...meta, questions, answers, rewardPoints,
    });
    persist(next);
    await award(points);
    return { score: attempt.score, points, attempt };
  };

  const gradesPresent = useMemo(() => {
    const set = new Set<string>([...INDEX.map((e) => e.grade), ...ALL_LESSONS.map((l) => l.grade)]);
    return GRADE_ORDER.filter((g) => set.has(g));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);
  const subjectsPresent = useMemo(() => {
    const set = new Set<string>([...INDEX.map((e) => e.subject), ...ALL_LESSONS.map((l) => l.subject)]);
    return SUBJECT_ORDER.filter((s) => set.has(s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const visibleLessons = useMemo(
    () => ALL_LESSONS.filter((l) => isVisibleInMode(l, mode, draftOverrides)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, draftOverrides, content],
  );
  const selectionLessons = visibleLessons.filter(
    (l) => l.grade === grade && l.subject === subject && l.term === term,
  );
  const selectionIndex = INDEX.filter(
    (e) => e.grade === grade && e.subject === subject && e.term === term,
  );
  const completedIds = useMemo(() => new Set(Object.keys(state.completedLessons)), [state]);
  const selectionDone = selectionLessons.filter((l) => completedIds.has(l.id)).length;
  const selectionPercent = completionPercent(selectionDone, selectionLessons.length);

  const units = useMemo(() => {
    const map = new Map<string, { unit: string; titleAr: string; titleEn: string; lessons: NormalizedLesson[]; planned: typeof selectionIndex }>();
    for (const e of selectionIndex) {
      const row = map.get(e.unit) ?? { unit: e.unit, titleAr: e.unitTitleAr, titleEn: e.unitTitleEn, lessons: [], planned: [] };
      map.set(e.unit, row);
    }
    for (const l of selectionLessons) {
      const row = map.get(l.unit) ?? { unit: l.unit, titleAr: l.unitTitleAr, titleEn: l.unitTitleEn, lessons: [], planned: [] };
      row.lessons.push(l);
      map.set(l.unit, row);
    }
    const lessonIds = new Set(selectionLessons.map((l) => l.id));
    for (const e of selectionIndex) {
      if (!lessonIds.has(e.lessonId)) map.get(e.unit)?.planned.push(e);
    }
    return [...map.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, subject, term, mode, draftOverrides, content]);

  const cumulativeCards = useMemo(() => {
    const groups = cumulativeGroups(selectionLessons, 3);
    return groups.map((group, i) => {
      const dataQuiz = DATA_CUMULATIVE.find(
        (dq) => dq.lessonIds.length > 0 && dq.lessonIds.every((id) => group.some((l) => l.id === id)),
      ) ?? DATA_CUMULATIVE.find(
        (dq) => dq.grade === grade && dq.subject === subject && dq.term === term && dq.id.includes(String(i + 1)),
      );
      const quiz = dataQuiz ?? synthesizeQuiz(
        `cumulative-${grade}-${subject}-${term}-${i + 1}`,
        `اختبار تراكمي ${i + 1}: ${group.map((l) => l.titleAr).join(' + ')}`,
        `Cumulative quiz ${i + 1}`,
        group,
      );
      return { group, quiz, unlocked: isCumulativeUnlocked(group.map((l) => l.id), completedIds, 3) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, subject, term, mode, draftOverrides, completedIds, content]);

  const openLesson = (lesson: NormalizedLesson) => {
    playClickSound();
    stopSpeaking();
    setActiveLesson(lesson);
    setActiveQuiz(null);
    setPhase('explain');
    window.scrollTo({ top: 0 });
  };

  const backToBrowse = () => {
    playClickSound();
    stopSpeaking();
    setActiveLesson(null);
    setActiveQuiz(null);
    setPlacementSubject(null);
  };

  const unlockTeacher = () => {
    setTeacherUnlocked(true);
    setMode('teacher');
  };

  const lockTeacher = () => {
    setTeacherUnlocked(false);
    setMode('child');
    setTab('browse');
  };

  const tabs: { id: Tab; icon: string; ar: string; en: string }[] = [
    { id: 'browse', icon: '📚', ar: 'الدروس', en: 'Lessons' },
    { id: 'nursery', icon: '🧸', ar: 'ركن الحضانة', en: 'Nursery' },
    { id: 'placement', icon: '🧭', ar: 'اختبار تحديد المستوى', en: 'Placement' },
    { id: 'certificates', icon: '🏆', ar: 'شهاداتي', en: 'Certificates' },
    { id: 'parent', icon: '👨‍👩‍👧', ar: 'ولي الأمر', en: 'Parent' },
    { id: 'teacher', icon: '👩‍🏫', ar: 'المعلم', en: 'Teacher' },
    { id: 'admin', icon: '🛠️', ar: 'الإدارة', en: 'Admin' },
  ];

  // ---------- Lesson detail ----------
  const renderLesson = (lesson: NormalizedLesson) => {
    const quizQuestions = [...lesson.quiz];
    if (quizQuestions.length < 5) {
      const seen = new Set(quizQuestions.map((qq) => qq.promptAr));
      for (const ex of lesson.exercises) {
        if (quizQuestions.length >= 5) break;
        if (!seen.has(ex.promptAr)) quizQuestions.push(ex);
      }
    }
    const lessonText = [
      ar ? lesson.titleAr : lesson.titleEn,
      ar ? lesson.introAr : lesson.introEn,
      ...lesson.sections.map((s) =>
        ar
          ? `${s.headingAr}. ${s.bodyAr}${s.exampleAr ? ` مثال: ${s.exampleAr}` : ''}`
          : `${s.headingEn}. ${s.bodyEn}${s.exampleEn ? ` Example: ${s.exampleEn}` : ''}`,
      ),
    ].filter(Boolean).join('\n');
    const guide = lesson.teacherGuide;
    const guideList = (v: unknown): string[] =>
      Array.isArray(v) ? v.map(String).filter(Boolean) : typeof v === 'string' && v ? [v] : [];

    return (
      <div className="space-y-5">
        <button type="button" onClick={backToBrowse} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-purple-50">
          {ar ? '→ كل الدروس' : '← All lessons'}
        </button>
        <BobbyGuide
          moment="lessonIntro"
          text={(ar ? lesson.introAr : lesson.introEn) || undefined}
        />
        <div className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-purple-600">
                {SUBJECT_LABELS[lesson.subject]?.emoji} {subjectLabel(lesson.subject, ar)} · {gradeLabel(lesson.grade, ar)} · {termLabel(lesson.term, ar)} · {ar ? lesson.unitTitleAr : lesson.unitTitleEn}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                {lesson.emoji} {ar ? lesson.titleAr : lesson.titleEn}
              </h1>
              {lesson.objectiveAr && (
                <p className="mt-1 text-sm font-semibold text-slate-500">🎯 {ar ? lesson.objectiveAr : lesson.objectiveEn}</p>
              )}
              {effectiveStatus(lesson, draftOverrides) === 'draft' && (
                <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                  {ar ? 'مسودة — غير ظاهرة للطفل' : 'Draft — hidden from child mode'}
                </span>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">+{lesson.rewardPoints} ⭐</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => speakText(lessonText, lang)}
                  className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-purple-700"
                >
                  🔊 {ar ? 'اسمع الدرس / إعادة' : 'Listen / replay'}
                </button>
                <button
                  type="button"
                  onClick={() => stopSpeaking()}
                  className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700"
                >
                  ⏹️
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 rounded-2xl bg-teal-50 px-4 py-2 text-sm font-extrabold text-teal-800">
            {phase === 'explain'
              ? ar ? '📖 الخطوة ١: الشرح أولاً — اقرأ واسمع بوبي' : '📖 Step 1: Explanation first — read and listen to Bobby'
              : phase === 'exercises'
                ? ar ? '✏️ الخطوة ٢: تدريبات' : '✏️ Step 2: Exercises'
                : ar ? '🏁 الخطوة ٣: اختبار الدرس' : '🏁 Step 3: Lesson quiz'}
          </p>

          {phase === 'explain' && (
            <div className="mt-5 space-y-4">
              {lesson.sections.length === 0 && (
                <p className="font-bold text-slate-500">{ar ? 'شرح هذا الدرس قيد الإعداد.' : 'Explanation coming soon.'}</p>
              )}
              {lesson.sections.map((s, i) => (
                <section key={i} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-extrabold text-teal-800">{ar ? s.headingAr : s.headingEn}</h2>
                    <button
                      type="button"
                      aria-label={ar ? 'اسمع هذا الجزء' : 'Hear this part'}
                      onClick={() => speakText(ar ? `${s.headingAr}. ${s.bodyAr}` : `${s.headingEn}. ${s.bodyEn}`, lang)}
                      className="shrink-0 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-extrabold text-purple-700"
                    >
                      🔊 {ar ? 'اسمع' : 'Listen'}
                    </button>
                  </div>
                  <p className="mt-1 leading-8 text-slate-700">{ar ? s.bodyAr : s.bodyEn}</p>
                  {(ar ? s.exampleAr : s.exampleEn) && (
                    <p className="mt-2 rounded-xl bg-amber-50 px-4 py-2 font-bold leading-8 text-amber-800">
                      💡 {ar ? 'مثال: ' : 'Example: '}{ar ? s.exampleAr : s.exampleEn}
                    </p>
                  )}
                </section>
              ))}
              {lesson.keywordsAr.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {lesson.keywordsAr.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => speakText(k, lang)}
                      className="rounded-full bg-purple-50 px-3 py-1 text-sm font-extrabold text-purple-700"
                    >
                      🔊 {k}
                    </button>
                  ))}
                </div>
              )}
              {lesson.summaryAr && (
                <p className="rounded-2xl bg-emerald-50 px-4 py-3 font-bold leading-8 text-emerald-800">
                  🌟 {lesson.summaryAr}
                </p>
              )}
            </div>
          )}
        </div>

        {canSeeTeacherGuide(mode) && guide && (
          <div className="space-y-3 rounded-3xl border-2 border-dashed border-purple-300 bg-purple-50/60 p-5">
            <h2 className="text-lg font-extrabold text-purple-900">👩‍🏫 {ar ? 'دليل المعلم' : 'Teacher Guide'}</h2>
            {([
              [ar ? 'التهيئة' : 'Hook', guideList(guide.hookAr)],
              [ar ? 'الأهداف' : 'Objectives', guideList(guide.objectivesAr ?? guide.objectives)],
              [ar ? 'المتطلبات السابقة' : 'Prerequisites', guideList(guide.prerequisitesAr)],
              [ar ? 'نواتج التعلم' : 'Outcomes', guideList(guide.outcomesAr)],
              [ar ? 'المهارات' : 'Skills', guideList(guide.skillsAr)],
              [ar ? 'خطوات الشرح' : 'Teaching steps', guideList(guide.teachingStepsAr ?? guide.stepsAr ?? guide.steps)],
              [ar ? 'أسئلة شفوية' : 'Oral questions', guideList(guide.oralQuestionsAr)],
              [ar ? 'أمثلة محلولة' : 'Solved examples', guideList(guide.solvedExamplesAr)],
              [ar ? 'أنشطة صفية' : 'Class activities', guideList(guide.classActivitiesAr ?? guide.activitiesAr ?? guide.activities)],
              [ar ? 'أخطاء شائعة' : 'Common mistakes', guideList(guide.commonMistakesAr ?? guide.commonMistakes)],
              [ar ? 'تدريبات إضافية' : 'Extra exercises', guideList(guide.extraExercisesAr)],
              [ar ? 'الواجب المنزلي' : 'Homework', guideList(guide.homeworkAr)],
              [ar ? 'العلاج والإثراء' : 'Remediation', guideList(guide.remediationAr ?? guide.differentiationAr ?? guide.differentiation)],
              [ar ? 'ربط بالحياة اليومية' : 'Daily-life link', guideList(guide.dailyLifeAr)],
              [ar ? 'التقويم' : 'Assessment', guideList(guide.assessmentAr ?? guide.assessment)],
              [ar ? 'ملخص الدرس' : 'Lesson summary', guideList(guide.summaryAr)],
              [ar ? 'ملاحظات' : 'Notes', guideList(guide.notesAr ?? guide.notes)],
              [ar ? 'الإجابات النموذجية' : 'Model answers', guideList(guide.modelAnswersAr ?? guide.modelAnswers)],
            ] as [string, string[]][]).filter(([, items]) => items.length > 0).map(([label, items]) => (
              <div key={label}>
                <h3 className="font-extrabold text-purple-800">{label}</h3>
                <ul className="mt-1 list-disc space-y-1 ps-5 font-semibold leading-7 text-slate-700">
                  {items.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="font-extrabold text-purple-800">{ar ? 'مفتاح إجابات اختبار الدرس' : 'Lesson quiz answer key'}</h3>
              <ol className="mt-1 list-decimal space-y-1 ps-5 font-semibold leading-7 text-slate-700">
                {quizQuestions.map((qq) => (
                  <li key={qq.id}>{ar ? qq.promptAr : qq.promptEn} — <b>{ar ? qq.optionsAr[qq.correctIndex] : qq.optionsEn[qq.correctIndex]}</b></li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {phase === 'explain' && (
          <button
            type="button"
            onClick={() => { playClickSound(); stopSpeaking(); setPhase(lesson.exercises.length ? 'exercises' : 'quiz'); window.scrollTo({ top: 0 }); }}
            className="w-full rounded-3xl bg-emerald-700 px-6 py-4 text-lg font-extrabold text-white shadow hover:bg-emerald-800"
          >
            ✏️ {ar ? 'فهمت الشرح — ابدأ التدريب' : 'I understood — start practice'}
          </button>
        )}
        {phase === 'exercises' && (
          <>
            <QuestionRunner
              key={`ex-${lesson.id}`}
              title={ar ? '✏️ تدريبات الدرس' : '✏️ Lesson exercises'}
              questions={lesson.exercises}
              ar={ar}
              mode={mode}
              submitLabel={ar ? 'تحقق من التدريبات' : 'Check exercises'}
              onSubmit={(answers) => submitAttempt(
                'exercises', lesson.id, lesson.titleAr,
                { grade: lesson.grade, subject: lesson.subject, term: lesson.term, unit: lesson.unit },
                lesson.exercises, 5, answers,
              )}
            />
            <button
              type="button"
              onClick={() => { playClickSound(); setPhase('quiz'); window.scrollTo({ top: 0 }); }}
              className="w-full rounded-3xl bg-purple-600 px-6 py-4 text-lg font-extrabold text-white shadow hover:bg-purple-700"
            >
              🏁 {ar ? 'إلى اختبار الدرس' : 'Go to the lesson quiz'}
            </button>
            <button type="button" onClick={() => setPhase('explain')} className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-700">
              📖 {ar ? 'ارجع للشرح' : 'Back to explanation'}
            </button>
          </>
        )}
        {phase === 'quiz' && (
          <>
            <QuestionRunner
              key={`quiz-${lesson.id}`}
              title={ar ? `🏁 اختبار الدرس (${quizQuestions.length} أسئلة)` : `🏁 Lesson quiz (${quizQuestions.length} questions)`}
              questions={quizQuestions}
              ar={ar}
              mode={mode}
              onSubmit={(answers) => submitAttempt(
                'lesson-quiz', lesson.id, lesson.titleAr,
                { grade: lesson.grade, subject: lesson.subject, term: lesson.term, unit: lesson.unit },
                quizQuestions, lesson.rewardPoints, answers,
              )}
              onDone={backToBrowse}
            />
            <button type="button" onClick={() => setPhase('explain')} className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-700">
              📖 {ar ? 'ارجع للشرح' : 'Back to explanation'}
            </button>
          </>
        )}
      </div>
    );
  };

  // ---------- Browse ----------
  const renderBrowse = () => (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" aria-label={ar ? 'الصف الدراسي' : 'Grade'}>
        {gradesPresent.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={grade === g}
            onClick={() => { playClickSound(); setGrade(g); }}
            className={`rounded-2xl px-4 py-2 text-sm font-bold shadow-sm transition ${grade === g ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 hover:bg-emerald-50'}`}
          >
            {GRADE_LABELS[g]?.emoji ?? '📘'} {gradeLabel(g, ar)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={ar ? 'المادة' : 'Subject'}>
        {subjectsPresent.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={subject === s}
            onClick={() => { playClickSound(); setSubject(s); }}
            className={`rounded-2xl px-5 py-2.5 font-extrabold shadow-sm transition ${subject === s ? 'bg-purple-600 text-white' : 'bg-white text-slate-700 hover:bg-purple-50'}`}
          >
            {SUBJECT_LABELS[s]?.emoji ?? '📘'} {subjectLabel(s, ar)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" aria-label={ar ? 'الفصل الدراسي' : 'Term'}>
        {['1', '2'].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={term === t}
            onClick={() => { playClickSound(); setTerm(t); }}
            className={`rounded-2xl px-4 py-2 text-sm font-bold shadow-sm transition ${term === t ? 'bg-teal-600 text-white' : 'bg-white text-slate-700 hover:bg-teal-50'}`}
          >
            {termLabel(t, ar)}
          </button>
        ))}
        <span className="ms-auto rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700">
          ✅ {ar
            ? `أكملت ${selectionDone} من ${selectionLessons.length} درسًا (${selectionPercent}%)`
            : `Completed ${selectionDone} of ${selectionLessons.length} lessons (${selectionPercent}%)`}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={selectionPercent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-teal-500 transition-all" style={{ width: `${selectionPercent}%` }} />
      </div>

      {units.length === 0 && (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <BobbyMascot mood="thinking" size={84} className="mx-auto" />
          <p className="mt-2 font-bold text-slate-600">
            {ar ? 'دروس هذا الاختيار قيد الإعداد — جرّب السنة الأولى!' : 'Lessons for this selection are coming — try Grade 1!'}
          </p>
        </div>
      )}

      {units.map((unit) => {
        const unitDone = unit.lessons.filter((l) => completedIds.has(l.id)).length;
        const unitQuizData = DATA_UNIT.find((dq) => dq.unit === unit.unit)
          ?? DATA_UNIT.find((dq) => dq.lessonIds.length > 0 && dq.lessonIds.every((id) => unit.lessons.some((l) => l.id === id)));
        const unitQuiz = unitQuizData ?? synthesizeQuiz(
          `unit-${unit.unit}`,
          `اختبار وحدة: ${unit.titleAr}`,
          `Unit quiz: ${unit.titleEn}`,
          unit.lessons,
          10,
        );
        const unitUnlocked = unit.lessons.length > 0 && unitDone === unit.lessons.length;
        return (
          <section key={unit.unit} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-800">📦 {ar ? unit.titleAr : unit.titleEn}</h2>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-700">
                {unitDone}/{unit.lessons.length} · {completionPercent(unitDone, unit.lessons.length)}%
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {unit.lessons.map((lesson) => {
                const done = state.completedLessons[lesson.id];
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => openLesson(lesson)}
                    className="rounded-3xl bg-white p-5 text-start shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-4xl">{lesson.emoji}</span>
                      {done ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">✅ {done.bestScore}%</span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">+{lesson.rewardPoints} ⭐</span>
                      )}
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-slate-900">{ar ? lesson.titleAr : lesson.titleEn}</h3>
                    {lesson.objectiveAr && (
                      <p className="mt-1 line-clamp-2 text-sm font-semibold leading-7 text-slate-500">🎯 {ar ? lesson.objectiveAr : lesson.objectiveEn}</p>
                    )}
                    <p className="mt-2 text-xs font-bold text-purple-600">
                      ✏️ {lesson.exercises.length} {ar ? 'تدريبات' : 'exercises'} · 🏁 {Math.max(lesson.quiz.length, Math.min(5, lesson.quiz.length + lesson.exercises.length))} {ar ? 'أسئلة اختبار' : 'quiz questions'}
                      {effectiveStatus(lesson, draftOverrides) === 'draft' && (ar ? ' · مسودة' : ' · draft')}
                    </p>
                  </button>
                );
              })}
              {unit.planned.map((entry) => (
                <div key={entry.id} className="rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 p-5 opacity-80">
                  <span className="text-3xl">🔒</span>
                  <h3 className="mt-2 font-extrabold text-slate-600">
                    {entry.titleAr.includes('يحتاج تحقق') || entry.titleAr.includes('Needs verification')
                      ? ar ? 'درس قادم' : 'Coming lesson'
                      : ar ? entry.titleAr : entry.titleEn}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-slate-400">{ar ? 'قريبًا مع بوبي 🦉' : 'Coming soon with Bobby 🦉'}</p>
                </div>
              ))}
            </div>
            {unitQuiz && (
              <button
                type="button"
                disabled={!unitUnlocked}
                onClick={() => { playClickSound(); setActiveQuiz({ quiz: unitQuiz, kind: 'unit' }); window.scrollTo({ top: 0 }); }}
                className="w-full rounded-3xl bg-gradient-to-l from-indigo-500 to-purple-600 px-6 py-4 font-extrabold text-white shadow transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {unitUnlocked ? '🏆' : '🔒'} {ar ? unitQuiz.titleAr : unitQuiz.titleEn}
                {!unitUnlocked && (ar ? ` — أكمل دروس الوحدة أولًا (${unitDone}/${unit.lessons.length})` : ` — finish the unit lessons first (${unitDone}/${unit.lessons.length})`)}
              </button>
            )}
          </section>
        );
      })}

      {cumulativeCards.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-800">🧩 {ar ? 'الاختبارات التراكمية' : 'Cumulative quizzes'}</h2>
          {cumulativeCards.map(({ group, quiz, unlocked }, i) => (
            <button
              key={i}
              type="button"
              disabled={!unlocked || !quiz}
              onClick={() => quiz && (playClickSound(), setActiveQuiz({ quiz, kind: 'cumulative' }), window.scrollTo({ top: 0 }))}
              className="w-full rounded-3xl bg-gradient-to-l from-amber-500 to-orange-500 px-6 py-4 text-start font-extrabold text-white shadow transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {unlocked ? '🧩' : '🔒'} {quiz ? (ar ? quiz.titleAr : quiz.titleEn) : ar ? 'اختبار تراكمي' : 'Cumulative quiz'}
              <span className="block text-xs font-bold text-amber-50">
                {unlocked
                  ? ar ? 'مفتوح — يغطي ٣ دروس' : 'Unlocked — covers 3 lessons'
                  : ar
                    ? `يُفتح بعد إكمال ٣ دروس (${group.filter((l) => completedIds.has(l.id)).length}/٣)`
                    : `Unlocks after completing 3 lessons (${group.filter((l) => completedIds.has(l.id)).length}/3)`}
              </span>
            </button>
          ))}
        </section>
      )}
    </div>
  );

  // ---------- Nursery ----------
  const tapNurseryCard = async (topic: NurseryTopic, card: NurseryCard) => {
    playClickSound();
    speakText(ar ? card.ar : card.en, lang);
    const key = `${topic.id}:${card.ar}`;
    const tapped = { ...nurseryTapped, [key]: true };
    setNurseryTapped(tapped);
    const allTapped = topic.cards.every((c) => tapped[`${topic.id}:${c.ar}`]);
    if (allTapped && !state.nurseryDone[topic.id]) {
      const now = Date.now();
      const attempt: AttemptRecord = {
        id: `curr_${now}_nursery`, childId, kind: 'nursery', refId: topic.id,
        titleAr: `ركن الحضانة: ${topic.ar}`, grade: 'nursery', subject: 'nursery',
        term: '1', unit: topic.id, score: 100, correctCount: topic.cards.length,
        totalQuestions: topic.cards.length, pointsAwarded: 10,
        completedAt: now, date: localDateKey(now),
      };
      persist({
        ...state,
        attempts: [...state.attempts, attempt],
        nurseryDone: { ...state.nurseryDone, [topic.id]: { pointsAwarded: 10, completedAt: now } },
      });
      await award(10);
      playSuccessChime();
    }
  };

  const renderNursery = () => (
    <div className="space-y-5">
      <BobbyGuide moment="greeting" text={ar ? 'أهلًا بك في ركن الحضانة! اضغط على أي بطاقة لتسمع اسمها مني 🦉' : 'Welcome to the nursery corner! Tap any card to hear me say it 🦉'} />
      {!nurseryTopic ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {NURSERY_TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => { playClickSound(); setNurseryTopic(topic); }}
              className="rounded-3xl bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span className="block text-5xl">{topic.emoji}</span>
              <span className="mt-2 block font-extrabold text-slate-900">{ar ? topic.ar : topic.en}</span>
              <span className="mt-1 block text-xs font-bold text-purple-600">
                {state.nurseryDone[topic.id]
                  ? ar ? '✅ أكملته +١٠ ⭐' : '✅ Done +10 ⭐'
                  : ar ? `${topic.cards.length} بطاقات · +١٠ ⭐` : `${topic.cards.length} cards · +10 ⭐`}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <button type="button" onClick={() => setNurseryTopic(null)} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">
            {ar ? '→ كل الموضوعات' : '← All topics'}
          </button>
          <h2 className="text-2xl font-extrabold text-slate-900">{nurseryTopic.emoji} {ar ? nurseryTopic.ar : nurseryTopic.en}</h2>
          <p className="text-sm font-bold text-slate-500">
            {ar ? 'اضغط على كل بطاقة لتسمعها وتكسب النقاط!' : 'Tap every card to hear it and earn points!'}
            {' '}({nurseryTopic.cards.filter((c) => nurseryTapped[`${nurseryTopic.id}:${c.ar}`]).length}/{nurseryTopic.cards.length})
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {nurseryTopic.cards.map((card) => {
              const tapped = nurseryTapped[`${nurseryTopic.id}:${card.ar}`];
              return (
                <button
                  key={card.ar}
                  type="button"
                  onClick={() => void tapNurseryCard(nurseryTopic, card)}
                  aria-label={`${ar ? card.ar : card.en} — ${ar ? 'اضغط للسماع' : 'tap to hear'}`}
                  className={`rounded-3xl p-5 text-center shadow-sm ring-1 transition hover:-translate-y-0.5 ${tapped ? 'bg-emerald-50 ring-emerald-200' : 'bg-white ring-slate-100'}`}
                >
                  <span className="block text-5xl">{card.emoji}</span>
                  <span className="mt-2 block text-lg font-extrabold text-slate-900">{ar ? card.ar : card.en}</span>
                  <span className="text-xs font-bold text-purple-600">🔊 {tapped ? '✅' : ''}</span>
                </button>
              );
            })}
          </div>
          {state.nurseryDone[nurseryTopic.id] && (
            <BobbyCelebration seed={nurseryTopic.id.length} title={ar ? '🎉 أكملت الموضوع وكسبت ١٠ نقاط!' : '🎉 Topic complete — 10 points earned!'} />
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={() => setRoute('adventures')} className="rounded-3xl bg-gradient-to-br from-amber-500 to-rose-500 p-5 font-extrabold text-white shadow">
          🗺️ {ar ? 'العب مغامرات بوبي' : "Play Bobby's Adventures"}
        </button>
        <button type="button" onClick={() => setRoute('stories')} className="rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-5 font-extrabold text-white shadow">
          📚 {ar ? 'اقرأ قصص بوبي' : "Read Bobby's Stories"}
        </button>
      </div>
    </div>
  );

  // ---------- Placement ----------
  const renderPlacement = () => {
    if (!placementSubject) {
      return (
        <div className="space-y-5">
          <BobbyGuide moment="tip" text={ar ? 'اختبار قصير من ٦ إلى ٨ أسئلة يساعدنا نختار من أين تبدأ في كل مادة 🧭' : 'A short 6–8 question test to choose where you start in each subject 🧭'} />
          <div className="grid gap-4 sm:grid-cols-3">
            {subjectsPresent.map((s) => {
              const done = state.placements[s];
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => { playClickSound(); setPlacementSubject(s); }}
                  className="rounded-3xl bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span className="block text-5xl">{SUBJECT_LABELS[s]?.emoji ?? '📘'}</span>
                  <span className="mt-2 block font-extrabold text-slate-900">{subjectLabel(s, ar)}</span>
                  <span className="mt-1 block text-xs font-bold text-purple-600">
                    {done
                      ? ar ? `نتيجتك السابقة: ${done.score}% — أعد الاختبار` : `Previous: ${done.score}% — retake`
                      : ar ? 'ابدأ الاختبار' : 'Start the test'}
                  </span>
                  {done && <span className="mt-2 block text-xs font-semibold leading-6 text-slate-500">{ar ? done.recommendationAr : done.recommendationEn}</span>}
                </button>
              );
            })}
          </div>
        </div>
      );
    }
    const questions = placementQuestions(placementSubject, visibleLessons, PLACEMENT_FALLBACK[placementSubject] ?? PLACEMENT_FALLBACK.arabic);
    const result = state.placements[placementSubject];
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => setPlacementSubject(null)} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">
          {ar ? '→ كل المواد' : '← All subjects'}
        </button>
        <QuestionRunner
          key={`placement-${placementSubject}`}
          title={ar ? `🧭 تحديد المستوى: ${subjectLabel(placementSubject, ar)}` : `🧭 Placement: ${subjectLabel(placementSubject, ar)}`}
          questions={questions}
          ar={ar}
          mode={mode}
          onSubmit={async (answers) => {
            const r = await submitAttempt(
              'placement', `placement-${placementSubject}`,
              `تحديد مستوى: ${subjectLabel(placementSubject, true)}`,
              { grade: '1', subject: placementSubject, term: '1', unit: '' },
              questions, 10, answers,
            );
            const rec = placementRecommendation(placementSubject, r.score, visibleLessons);
            persist({ ...loadCurriculumState(childId), placements: { ...state.placements, [placementSubject]: rec } });
            return r;
          }}
        />
        {result && (
          <div className="rounded-3xl bg-teal-50 p-5">
            <p className="font-extrabold text-teal-900">🧭 {ar ? 'توصية بوبي' : "Bobby's recommendation"} ({result.score}%)</p>
            <p className="mt-1 font-bold leading-8 text-teal-800">{ar ? result.recommendationAr : result.recommendationEn}</p>
            {result.startLessonId && (
              <button
                type="button"
                onClick={() => {
                  const lesson = visibleLessons.find((l) => l.id === result.startLessonId);
                  if (lesson) { setTab('browse'); openLesson(lesson); }
                }}
                className="mt-3 rounded-2xl bg-teal-600 px-5 py-2.5 font-extrabold text-white shadow"
              >
                {ar ? 'ابدأ من الدرس المقترح ←' : 'Start the suggested lesson →'}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  // ---------- Certificates ----------
  const certAttempts = useMemo(() => {
    const best = new Map<string, AttemptRecord>();
    for (const a of state.attempts) {
      if ((a.kind === 'lesson-quiz' || a.kind === 'cumulative' || a.kind === 'unit') && a.score >= 50) {
        const prev = best.get(a.refId);
        if (!prev || a.score > prev.score) best.set(a.refId, a);
      }
    }
    return [...best.values()].sort((a, b) => b.completedAt - a.completedAt);
  }, [state]);

  const renderCertificates = () => (
    <div className="space-y-4">
      <BobbyGuide moment="celebrate" text={ar ? 'شهاداتك جاهزة للطباعة! اختر شهادة واضغط اطبع 🏆' : 'Your certificates are ready to print! Pick one and press print 🏆'} />
      {certAttempts.length === 0 ? (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <BobbyMascot mood="encouraging" size={84} className="mx-auto" />
          <p className="mt-2 font-bold text-slate-600">
            {ar ? 'أكمل اختبار درس بنتيجة ٥٠٪ أو أكثر لتحصل على أول شهادة!' : 'Finish a lesson quiz with 50% or more to earn your first certificate!'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {certAttempts.map((a) => (
            <div key={a.id} className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm">
              <div className="text-4xl">🏆</div>
              <h3 className="mt-2 font-extrabold text-slate-900">{a.titleAr}</h3>
              <p className="mt-1 text-sm font-bold text-slate-500">
                {activeChild?.name ?? ''} · {gradeLabel(a.grade, ar)} · {subjectLabel(a.subject, ar)} · {a.score}% · {a.date}
              </p>
              <button
                type="button"
                onClick={() => { setCertAttempt(a); setTimeout(() => window.print(), 60); }}
                className="mt-3 rounded-2xl bg-amber-500 px-5 py-2.5 font-extrabold text-white shadow hover:bg-amber-600"
              >
                🖨️ {ar ? 'اطبع الشهادة' : 'Print certificate'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ---------- Parent ----------
  const renderParent = () => {
    const { strengths, weaknesses, bySubject } = strengthsWeaknesses(state.attempts);
    const weekly = weeklySummary(state.attempts);
    const published = ALL_LESSONS.filter((l) => effectiveStatus(l, draftOverrides) === 'published');
    const completed = published.filter((l) => completedIds.has(l.id));
    const incomplete = published.filter((l) => !completedIds.has(l.id));
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900">
          👨‍👩‍👧 {ar ? `تقدم ${activeChild?.name ?? 'طفلك'} في المناهج` : `${activeChild?.name ?? 'Your child'}'s curriculum progress`}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [ar ? 'دروس مكتملة' : 'Lessons done', `${completed.length}/${published.length}`],
            [ar ? 'نسبة الإكمال' : 'Completion', `${completionPercent(completed.length, published.length)}%`],
            [ar ? 'محاولات هذا الأسبوع' : 'Attempts this week', String(weekly.attempts)],
            [ar ? 'متوسط الأسبوع' : 'Weekly average', weekly.averageScore === null ? '—' : `${weekly.averageScore}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl bg-white p-4 text-center shadow-sm">
              <div className="text-2xl font-black text-purple-600">{value}</div>
              <div className="mt-1 text-xs font-bold text-slate-500">{label}</div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">📅 {ar ? 'الملخص الأسبوعي (آخر ٧ أيام)' : 'Weekly summary (last 7 days)'}</h3>
          <p className="mt-2 font-semibold leading-8 text-slate-600">
            {ar
              ? `${weekly.lessonsCompleted} درسًا مكتملًا · ${weekly.attempts} محاولة · ${weekly.pointsEarned} نقطة · نشط في ${weekly.activeDays} يوم`
              : `${weekly.lessonsCompleted} lessons completed · ${weekly.attempts} attempts · ${weekly.pointsEarned} points · active ${weekly.activeDays} days`}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="font-extrabold text-slate-900">📊 {ar ? 'الأداء حسب المادة' : 'Performance by subject'}</h3>
            {bySubject.length === 0 && <p className="mt-2 text-sm font-semibold text-slate-500">{ar ? 'لا محاولات بعد.' : 'No attempts yet.'}</p>}
            {bySubject.map((s) => (
              <div key={s.key} className="mt-3">
                <div className="flex justify-between text-sm font-bold text-slate-700">
                  <span>{SUBJECT_LABELS[s.key]?.emoji} {subjectLabel(s.key, ar)}</span>
                  <span>{s.percent}%</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-purple-500" style={{ width: `${s.percent}%` }} />
                </div>
              </div>
            ))}
            {subjectsPresent.map((s) => {
              const total = published.filter((l) => l.subject === s).length;
              const done = published.filter((l) => l.subject === s && completedIds.has(l.id)).length;
              return (
                <p key={s} className="mt-2 text-xs font-bold text-slate-500">
                  {subjectLabel(s, ar)}: {ar ? 'أكمل' : 'completed'} {done}/{total} ({completionPercent(done, total)}%)
                </p>
              );
            })}
          </div>
          <div className="space-y-4">
            <div className="rounded-3xl bg-emerald-50 p-5">
              <h3 className="font-extrabold text-emerald-900">💪 {ar ? 'نقاط القوة' : 'Strengths'}</h3>
              {strengths.length === 0
                ? <p className="mt-1 text-sm font-semibold text-emerald-700">{ar ? 'ستظهر بعد مزيد من التدريب.' : 'Will appear with more practice.'}</p>
                : strengths.map((s) => <p key={s.key} className="mt-1 font-bold text-emerald-800">✅ {s.key} — {s.percent}%</p>)}
            </div>
            <div className="rounded-3xl bg-rose-50 p-5">
              <h3 className="font-extrabold text-rose-900">🎯 {ar ? 'يحتاج تدريبًا' : 'Needs practice'}</h3>
              {weaknesses.length === 0
                ? <p className="mt-1 text-sm font-semibold text-rose-700">{ar ? 'لا نقاط ضعف واضحة — أحسنتم!' : 'No clear weaknesses — well done!'}</p>
                : weaknesses.map((s) => <p key={s.key} className="mt-1 font-bold text-rose-800">📌 {s.key} — {s.percent}%</p>)}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="font-extrabold text-slate-900">✅ {ar ? 'دروس مكتملة' : 'Completed lessons'} ({completed.length})</h3>
            <ul className="mt-2 space-y-1 font-semibold text-slate-600">
              {completed.map((l) => (
                <li key={l.id}>{l.emoji} {ar ? l.titleAr : l.titleEn} — {state.completedLessons[l.id]?.bestScore}% · {gradeLabel(l.grade, ar)}</li>
              ))}
              {completed.length === 0 && <li>{ar ? 'لا دروس مكتملة بعد.' : 'None yet.'}</li>}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="font-extrabold text-slate-900">⏳ {ar ? 'دروس لم تُكمل بعد' : 'Not yet completed'} ({incomplete.length})</h3>
            <ul className="mt-2 max-h-64 space-y-1 overflow-auto font-semibold text-slate-600">
              {incomplete.map((l) => (
                <li key={l.id}>{l.emoji} {ar ? l.titleAr : l.titleEn} · {subjectLabel(l.subject, ar)} · {gradeLabel(l.grade, ar)}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">🕘 {ar ? 'آخر المحاولات' : 'Recent attempts'}</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm font-semibold text-slate-600">
              <thead>
                <tr className="text-start text-slate-400">
                  <th className="py-1 text-start">{ar ? 'التاريخ' : 'Date'}</th>
                  <th className="py-1 text-start">{ar ? 'النشاط' : 'Activity'}</th>
                  <th className="py-1 text-start">{ar ? 'المادة' : 'Subject'}</th>
                  <th className="py-1 text-start">{ar ? 'النتيجة' : 'Score'}</th>
                  <th className="py-1 text-start">⭐</th>
                </tr>
              </thead>
              <tbody>
                {[...state.attempts].slice(-10).reverse().map((a) => (
                  <tr key={a.id} className="border-t border-slate-100">
                    <td className="py-1.5">{a.date}</td>
                    <td className="py-1.5">{a.titleAr}</td>
                    <td className="py-1.5">{subjectLabel(a.subject, ar)}</td>
                    <td className="py-1.5">{a.score}%</td>
                    <td className="py-1.5">{a.pointsAwarded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ---------- Teacher ----------
  const classRows = useMemo(() => {
    const rows = [
      ...appChildren.map((c) => ({ id: c.id, name: c.name, grade: '', source: ar ? 'حساب التطبيق' : 'App account' })),
      ...classList.map((c) => ({ id: c.id, name: c.name, grade: c.grade, source: ar ? 'قائمة الفصل' : 'Class list' })),
    ];
    return rows.map((row) => {
      const s = row.id === childId ? state : loadCurriculumState(row.id);
      const avg = s.attempts.length
        ? Math.round(s.attempts.reduce((sum, a) => sum + a.score, 0) / s.attempts.length)
        : null;
      return { ...row, state: s, avg };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appChildren, classList, state, childId]);

  const exportCsv = () => {
    const csv = attemptsToCsv(
      classRows.flatMap((row) => row.state.attempts.map((attempt) => ({ childName: row.name, attempt }))),
    );
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `bobby-curriculum-${localDateKey(Date.now())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderTeacher = () => {
    if (!teacherUnlocked) return <TeacherPinGate ar={ar} onUnlock={unlockTeacher} />;
    const teacherLesson = ALL_LESSONS.find((l) => l.id === teacherLessonId) ?? ALL_LESSONS[0];
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-slate-900">👩‍🏫 {ar ? 'لوحة المعلم' : 'Teacher dashboard'}</h2>
          <div className="flex gap-2">
            <button type="button" onClick={exportCsv} className="rounded-2xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white shadow">
              ⬇️ CSV
            </button>
            <button
              type="button"
              onClick={() => { setPrintReport(true); setTimeout(() => window.print(), 60); }}
              className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-extrabold text-white shadow"
            >
              🖨️ {ar ? 'اطبع التقرير' : 'Print report'}
            </button>
            <button type="button" onClick={lockTeacher} className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-extrabold text-slate-700">
              🔒 {ar ? 'قفل' : 'Lock'}
            </button>
          </div>
        </div>
        <p className="rounded-2xl bg-purple-50 px-4 py-2 text-sm font-bold text-purple-800">
          {ar
            ? 'وضع المعلم مفتوح: دليل المعلم والإجابات النموذجية ظاهرة في الدروس. بدّل إلى وضع الطفل من الأعلى قبل تسليم الجهاز للطفل.'
            : 'Teacher mode is open: guides and model answers are visible in lessons. Switch back to child mode before handing the device to a child.'}
        </p>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">➕ {ar ? 'إضافة طفل إلى قائمة الفصل' : 'Add a child to the class list'}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={newChildName}
              onChange={(e) => setNewChildName(e.target.value)}
              placeholder={ar ? 'اسم الطفل' : "Child's name"}
              aria-label={ar ? 'اسم الطفل' : "Child's name"}
              className="min-w-44 flex-1 rounded-2xl border border-slate-200 px-4 py-2.5 font-bold"
            />
            <select
              value={newChildGrade}
              onChange={(e) => setNewChildGrade(e.target.value)}
              aria-label={ar ? 'الصف' : 'Grade'}
              className="rounded-2xl border border-slate-200 px-3 py-2.5 font-bold"
            >
              {GRADE_ORDER.map((g) => <option key={g} value={g}>{gradeLabel(g, ar)}</option>)}
            </select>
            <button
              type="button"
              disabled={!newChildName.trim()}
              onClick={() => {
                const child: ClassChild = {
                  id: `class-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  name: newChildName.trim(),
                  grade: newChildGrade,
                  addedAt: Date.now(),
                };
                setClassList(saveClassList([...classList, child]));
                setNewChildName('');
              }}
              className="rounded-2xl bg-purple-600 px-5 py-2.5 font-extrabold text-white shadow disabled:opacity-40"
            >
              {ar ? 'إضافة' : 'Add'}
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">🧒 {ar ? 'أداء الأطفال' : 'Children performance'}</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm font-semibold text-slate-600">
              <thead>
                <tr className="text-slate-400">
                  <th className="py-1 text-start">{ar ? 'الطفل' : 'Child'}</th>
                  <th className="py-1 text-start">{ar ? 'المصدر' : 'Source'}</th>
                  <th className="py-1 text-start">{ar ? 'دروس مكتملة' : 'Lessons'}</th>
                  <th className="py-1 text-start">{ar ? 'محاولات' : 'Attempts'}</th>
                  <th className="py-1 text-start">{ar ? 'المتوسط' : 'Average'}</th>
                  <th className="py-1 text-start">{ar ? 'نقاط المناهج' : 'Points'}</th>
                  <th className="py-1 text-start" />
                </tr>
              </thead>
              <tbody>
                {classRows.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100">
                    <td className="py-2 font-extrabold text-slate-800">{row.name}{row.grade ? ` · ${gradeLabel(row.grade, ar)}` : ''}</td>
                    <td className="py-2">{row.source}</td>
                    <td className="py-2">{Object.keys(row.state.completedLessons).length}</td>
                    <td className="py-2">{row.state.attempts.length}</td>
                    <td className="py-2">{row.avg === null ? '—' : `${row.avg}%`}</td>
                    <td className="py-2">{row.state.attempts.reduce((s, a) => s + a.pointsAwarded, 0)} ⭐</td>
                    <td className="py-2">
                      {row.id.startsWith('class-') && (
                        <button
                          type="button"
                          onClick={() => setClassList(saveClassList(classList.filter((c) => c.id !== row.id)))}
                          className="rounded-lg bg-rose-50 px-2 py-1 text-xs font-extrabold text-rose-600"
                        >
                          {ar ? 'حذف' : 'Remove'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {teacherLesson && (
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="font-extrabold text-slate-900">📖 {ar ? 'دليل المعلم والإجابات النموذجية' : 'Teacher guide & model answers'}</h3>
            <select
              value={teacherLesson.id}
              onChange={(e) => setTeacherLessonId(e.target.value)}
              aria-label={ar ? 'اختر درسًا' : 'Choose a lesson'}
              className="mt-3 w-full rounded-2xl border border-slate-200 px-3 py-2.5 font-bold"
            >
              {ALL_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {gradeLabel(l.grade, ar)} · {subjectLabel(l.subject, ar)} · {ar ? l.titleAr : l.titleEn}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => { setTab('browse'); openLesson(teacherLesson); }}
              className="mt-3 rounded-2xl bg-purple-600 px-5 py-2.5 font-extrabold text-white shadow"
            >
              {ar ? 'افتح الدرس بدليل المعلم ←' : 'Open lesson with teacher guide →'}
            </button>
            <ol className="mt-4 list-decimal space-y-1 ps-5 font-semibold leading-7 text-slate-700">
              {teacherLesson.quiz.map((qq) => (
                <li key={qq.id}>
                  {ar ? qq.promptAr : qq.promptEn} — <b>{ar ? qq.optionsAr[qq.correctIndex] : qq.optionsEn[qq.correctIndex]}</b>
                  {(ar ? qq.explanationAr : qq.explanationEn) && <span className="text-slate-500"> ({ar ? qq.explanationAr : qq.explanationEn})</span>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  };

  // ---------- Admin ----------
  const renderAdmin = () => {
    if (!teacherUnlocked) return <TeacherPinGate ar={ar} onUnlock={unlockTeacher} />;
    const { rows, overallPercent } = completeness(INDEX, ALL_LESSONS);
    const plannedCount = INDEX.filter((e) => e.status === 'planned').length;
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900">🛠️ {ar ? 'إدارة المحتوى' : 'Content admin'}</h2>
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">
            ✅ {ar ? `اكتمال المحتوى الكلي: ${overallPercent}%` : `Overall content completeness: ${overallPercent}%`}
          </h3>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {ar
              ? `${ALL_LESSONS.length} درسًا بمحتوى فعلي من ${INDEX.length} درسًا في الفهرس (${plannedCount} قيد الإعداد/التحقق).`
              : `${ALL_LESSONS.length} lessons with real content of ${INDEX.length} indexed (${plannedCount} planned/needs verification).`}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm font-semibold text-slate-600">
              <thead>
                <tr className="text-slate-400">
                  <th className="py-1 text-start">{ar ? 'الصف' : 'Grade'}</th>
                  <th className="py-1 text-start">{ar ? 'المادة' : 'Subject'}</th>
                  <th className="py-1 text-start">{ar ? 'الفصل' : 'Term'}</th>
                  <th className="py-1 text-start">{ar ? 'محتوى/فهرس' : 'Content/index'}</th>
                  <th className="py-1 text-start">{ar ? 'منشور' : 'Published'}</th>
                  <th className="py-1 text-start">%</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.grade}-${r.subject}-${r.term}`} className="border-t border-slate-100">
                    <td className="py-1.5">{gradeLabel(r.grade, ar)}</td>
                    <td className="py-1.5">{subjectLabel(r.subject, ar)}</td>
                    <td className="py-1.5">{termLabel(r.term, ar)}</td>
                    <td className="py-1.5">{r.withContent}/{r.total}</td>
                    <td className="py-1.5">{r.published}</td>
                    <td className="py-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${r.percent === 100 ? 'bg-emerald-50 text-emerald-700' : r.percent > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                        {r.percent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="font-extrabold text-slate-900">📝 {ar ? 'نشر / مسودة لكل درس' : 'Draft / published per lesson'}</h3>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {ar ? 'المسودة مخفية عن وضع الطفل وولي الأمر، وظاهرة للمعلم والإدارة. يُحفظ الاختيار على هذا الجهاز.' : 'Drafts are hidden from child/parent mode, visible to teacher/admin. Stored on this device.'}
          </p>
          <ul className="mt-3 space-y-2">
            {ALL_LESSONS.map((lesson) => {
              const status = effectiveStatus(lesson, draftOverrides);
              return (
                <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-2.5">
                  <span className="font-bold text-slate-700">
                    {lesson.emoji} {ar ? lesson.titleAr : lesson.titleEn}
                    <span className="ms-2 text-xs font-semibold text-slate-400">
                      {gradeLabel(lesson.grade, ar)} · {subjectLabel(lesson.subject, ar)} · {termLabel(lesson.term, ar)}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={status === 'published'}
                    onClick={() => {
                      const next = { ...draftOverrides, [lesson.id]: (status === 'published' ? 'draft' : 'published') as LessonStatus };
                      setDraftOverrides(saveDraftOverrides(next));
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-extrabold text-white ${status === 'published' ? 'bg-emerald-600' : 'bg-amber-500'}`}
                  >
                    {status === 'published' ? (ar ? 'منشور ✓' : 'Published ✓') : ar ? 'مسودة' : 'Draft'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  };

  // ---------- Shell ----------
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-600 p-5 text-white shadow-md">
        <BobbyMascot mood="reading" size={72} />
        <div>
          <h1 className="text-2xl font-extrabold">🏫 {ar ? 'المناهج الدراسية' : 'School Curriculum'}</h1>
          <p className="text-sm font-semibold text-purple-50">
            {ar
              ? 'من رياض الأطفال إلى السنة السادسة — دروس وتدريبات واختبارات وشهادات مع بوبي'
              : 'Kindergarten to grade 6 — lessons, exercises, quizzes and certificates with Bobby'}
          </p>
          <p className="mt-1 text-xs font-bold text-amber-200">
            ✅ {ar
              ? `أكملت ${Object.keys(state.completedLessons).length} درسًا · ${state.attempts.length} محاولة`
              : `${Object.keys(state.completedLessons).length} lessons completed · ${state.attempts.length} attempts`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => {
              playClickSound();
              setTab(t.id);
              setActiveLesson(null);
              setActiveQuiz(null);
              if (t.id === 'admin' && teacherUnlocked) setMode('admin');
              if (t.id === 'teacher' && teacherUnlocked) setMode('teacher');
            }}
            className={`rounded-2xl px-4 py-2 text-sm font-extrabold shadow-sm transition ${tab === t.id ? 'bg-purple-600 text-white' : 'bg-white text-slate-700 hover:bg-purple-50'}`}
          >
            {t.icon} {ar ? t.ar : t.en}
          </button>
        ))}
        {teacherUnlocked && (
          <span className="ms-auto flex items-center gap-1 rounded-full bg-purple-50 p-1" role="group" aria-label={ar ? 'الوضع' : 'Mode'}>
            {(['child', 'teacher', 'admin'] as CurriculumMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${mode === m ? 'bg-purple-600 text-white' : 'text-purple-700'}`}
              >
                {m === 'child' ? (ar ? '🧒 طفل' : '🧒 Child') : m === 'teacher' ? (ar ? '👩‍🏫 معلم' : '👩‍🏫 Teacher') : ar ? '🛠️ إدارة' : '🛠️ Admin'}
              </button>
            ))}
          </span>
        )}
      </div>

      {activeQuiz ? (
        <div className="space-y-4">
          <button type="button" onClick={backToBrowse} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">
            {ar ? '→ رجوع للدروس' : '← Back to lessons'}
          </button>
          <QuestionRunner
            key={activeQuiz.quiz.id}
            title={`${activeQuiz.kind === 'cumulative' ? '🧩' : '🏆'} ${ar ? activeQuiz.quiz.titleAr : activeQuiz.quiz.titleEn}`}
            questions={activeQuiz.quiz.questions}
            ar={ar}
            mode={mode}
            onSubmit={(answers) => submitAttempt(
              activeQuiz.kind, activeQuiz.quiz.id, activeQuiz.quiz.titleAr,
              { grade: activeQuiz.quiz.grade, subject: activeQuiz.quiz.subject, term: activeQuiz.quiz.term, unit: activeQuiz.quiz.unit },
              activeQuiz.quiz.questions, activeQuiz.quiz.rewardPoints, answers,
            )}
            onDone={backToBrowse}
          />
        </div>
      ) : activeLesson ? (
        renderLesson(activeLesson)
      ) : tab === 'browse' ? (
        renderBrowse()
      ) : tab === 'nursery' ? (
        renderNursery()
      ) : tab === 'placement' ? (
        renderPlacement()
      ) : tab === 'certificates' ? (
        renderCertificates()
      ) : tab === 'parent' ? (
        renderParent()
      ) : tab === 'teacher' ? (
        renderTeacher()
      ) : (
        renderAdmin()
      )}

      {certAttempt &&
        createPortal(
          <section className="certificate-print" aria-hidden="true">
            <div className="certificate-frame">
              <p className="certificate-kicker">{ar ? 'أكاديمية بوبي للتعلم' : 'Bobby Learning Academy'}</p>
              <h2 className="certificate-title">🏆 {ar ? 'شهادة إنجاز' : 'Certificate of Achievement'}</h2>
              <p className="certificate-intro">{ar ? 'تُمنح هذه الشهادة إلى البطل' : 'This certificate is proudly presented to'}</p>
              <p className="certificate-name">{activeChild?.name ?? (ar ? 'بطل بوبي' : 'Bobby Hero')}</p>
              <p className="certificate-line">
                {ar
                  ? `لإتمامه «${certAttempt.titleAr}» — ${gradeLabel(certAttempt.grade, ar)} · ${subjectLabel(certAttempt.subject, ar)}`
                  : `For completing "${certAttempt.titleAr}" — ${gradeLabel(certAttempt.grade, ar)} · ${subjectLabel(certAttempt.subject, ar)}`}
              </p>
              <p className="certificate-line">{ar ? `النتيجة: ${certAttempt.score}%` : `Score: ${certAttempt.score}%`}</p>
              <p className="certificate-date">{certAttempt.date}</p>
              <p className="certificate-cheer">{ar ? 'أحسنت يا بطل! بوبي فخور بك 🦉' : 'Well done, hero! Bobby is proud of you 🦉'}</p>
              <p className="certificate-owl" aria-hidden="true">🦉</p>
            </div>
          </section>,
          document.body,
        )}

      {printReport &&
        teacherUnlocked &&
        createPortal(
          <section className="report-print" aria-hidden="true">
            <div className="certificate-frame">
              <p className="certificate-kicker">{ar ? 'أكاديمية بوبي للتعلم' : 'Bobby Learning Academy'}</p>
              <h2 className="certificate-title">{ar ? 'تقرير الفصل' : 'Class Report'}</h2>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>{ar ? 'الطفل' : 'Child'}</th>
                    <th>{ar ? 'دروس' : 'Lessons'}</th>
                    <th>{ar ? 'محاولات' : 'Attempts'}</th>
                    <th>{ar ? 'المتوسط' : 'Average'}</th>
                  </tr>
                </thead>
                <tbody>
                  {classRows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name}</td>
                      <td>{Object.keys(row.state.completedLessons).length}</td>
                      <td>{row.state.attempts.length}</td>
                      <td>{row.avg === null ? '—' : `${row.avg}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="certificate-date">{localDateKey(Date.now())}</p>
              <p className="certificate-owl" aria-hidden="true">🦉</p>
            </div>
          </section>,
          document.body,
        )}
    </div>
  );
}
