import { useEffect, useMemo, useRef, useState } from 'react';
import { BobbyMascot } from '../../components/ui';
import { BobbyCelebration, BobbyGuide } from '../bobby-character/BobbyGuide';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { useAppStore } from '../../store/useAppStore';
import { Narrator, type NarratorState } from '../../utils/narrator';
import { speakText } from '../../utils/speak';
import { ARABIC_ALPHABET, letterSayAr, letterSayEn } from '../adventures/arabicAlphabet';
import { playClickSound, playErrorSound, playSuccessChime } from '../../utils/sound';
import {
  ALL_LESSONS,
  LESSON_GRADES,
  LESSON_SUBJECTS,
  lessonsFor,
  loadLessonCompletions,
  saveLessonCompletion,
  type Lesson,
  type LessonCompletions,
  type LessonGrade,
  type LessonSubject,
} from './lessonsData';

export default function LessonsView() {
  const { lang, activeChild, refreshChild } = useAppStore();
  const ar = lang === 'ar';
  const [subject, setSubject] = useState<LessonSubject>('arabic');
  const [grade, setGrade] = useState<LessonGrade>('pre');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  // Explanation first: questions stay hidden until «ابدأ التدريب».
  const [phase, setPhase] = useState<'explain' | 'practice'>('explain');
  const [result, setResult] = useState<{ score: number; points: number } | null>(null);
  const [completions, setCompletions] = useState<LessonCompletions>({});
  const [narratorState, setNarratorState] = useState<NarratorState>('idle');
  const narratorRef = useRef<Narrator | null>(null);

  useEffect(() => {
    setCompletions(loadLessonCompletions(activeChild?.id));
  }, [activeChild?.id]);

  useEffect(() => {
    const narrator = new Narrator({ onState: setNarratorState });
    narratorRef.current = narrator;
    return () => narrator.stop();
  }, []);

  const lessons = useMemo(() => lessonsFor(subject, grade), [subject, grade]);
  const doneCount = ALL_LESSONS.filter((l) => completions[l.id]).length;

  const openLesson = (lesson: Lesson) => {
    playClickSound();
    narratorRef.current?.stop();
    setActiveLesson(lesson);
    setPhase('explain');
    setAnswers({});
    setChecked(false);
    setResult(null);
    window.scrollTo({ top: 0 });
  };

  const backToList = () => {
    playClickSound();
    narratorRef.current?.stop();
    setActiveLesson(null);
  };

  const toggleNarration = () => {
    if (!activeLesson) return;
    const narrator = narratorRef.current;
    if (!narrator) return;
    if (narratorState === 'playing' || narratorState === 'paused' || narratorState === 'loading') {
      narrator.stop();
      return;
    }
    narrator.setLang(ar ? 'ar' : 'en');
    const text = [
      ar ? activeLesson.titleAr : activeLesson.titleEn,
      ...activeLesson.sections.map((s) =>
        ar
          ? `${s.headingAr}. ${s.bodyAr}${s.exampleAr ? ` مثال: ${s.exampleAr}` : ''}`
          : `${s.headingEn ?? s.headingAr}. ${s.bodyEn ?? s.bodyAr}${s.exampleEn ?? s.exampleAr ? ` Example: ${s.exampleEn ?? s.exampleAr}` : ''}`,
      ),
    ].join('\n');
    narrator.play([{ text }], 0, 'all');
  };

  const checkAnswers = async () => {
    if (!activeLesson) return;
    const total = activeLesson.questions.length;
    const correct = activeLesson.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    setChecked(true);
    if (score >= 50) playSuccessChime();
    else playErrorSound();

    // Points only on the first completion (same anti-farming rule as quizzes).
    let points = 0;
    if (activeChild && !completions[activeLesson.id] && score > 0) {
      points = Math.round((score / 100) * activeLesson.rewardPoints);
      if (points > 0) {
        await awardPointsAndCheckAchievements(activeChild.id, points);
        await refreshChild();
      }
    }
    if (activeChild) {
      setCompletions(
        saveLessonCompletion(activeChild.id, activeLesson.id, {
          score,
          pointsAwarded: points,
          completedAt: Date.now(),
        }),
      );
    }
    setResult({ score, points });
  };

  // ---------- Lesson detail ----------
  if (activeLesson) {
    const gradeLabel = LESSON_GRADES.find((g) => g.id === activeLesson.grade);
    const subjectLabel = LESSON_SUBJECTS.find((s) => s.id === activeLesson.subject);
    const allAnswered = activeLesson.questions.every((q) => answers[q.id] !== undefined);
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={backToList}
          className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-purple-50"
        >
          {ar ? '→ كل الدروس' : '← All lessons'}
        </button>

        <BobbyGuide moment="lessonIntro" />
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-purple-600">
                {subjectLabel?.emoji} {ar ? subjectLabel?.labelAr : subjectLabel?.labelEn} ·{' '}
                {ar ? gradeLabel?.labelAr : gradeLabel?.labelEn}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                {activeLesson.emoji} {ar ? activeLesson.titleAr : activeLesson.titleEn}
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                🎯 {ar ? activeLesson.objectiveAr : activeLesson.objectiveEn}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                +{activeLesson.rewardPoints} ⭐
              </span>
              <button
                type="button"
                onClick={toggleNarration}
                className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-purple-700"
              >
                {narratorState === 'playing' || narratorState === 'loading'
                  ? ar
                    ? '⏹️ إيقاف الصوت'
                    : '⏹️ Stop voice'
                  : ar
                    ? '🔊 اسمع الدرس'
                    : '🔊 Listen to the lesson'}
              </button>
            </div>
          </div>

          <p className="mt-4 rounded-2xl bg-teal-50 px-4 py-2 text-sm font-extrabold text-teal-800">
            {phase === 'explain'
              ? ar
                ? '📖 الخطوة ١: اقرأ شرح بوبي والأمثلة أولاً، وبعدها ابدأ التدريب'
                : '📖 Step 1: Read Bobby\'s explanation and examples first, then start practice'
              : ar
                ? '✏️ الخطوة ٢: التدريب — أجب عن الأسئلة'
                : '✏️ Step 2: Practice — answer the questions'}
          </p>
          <div className="mt-5 space-y-4">
            {activeLesson.sections.map((section, i) => (
              <section key={i} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <h2 className="font-extrabold text-teal-800">
                  {ar ? section.headingAr : (section.headingEn ?? section.headingAr)}
                </h2>
                <p className="mt-1 leading-8 text-slate-700">
                  {ar ? section.bodyAr : (section.bodyEn ?? section.bodyAr)}
                </p>
                {(ar ? section.exampleAr : (section.exampleEn ?? section.exampleAr)) && (
                  <p className="mt-2 rounded-xl bg-amber-50 px-4 py-2 font-bold leading-8 text-amber-800">
                    💡 {ar ? 'مثال: ' : 'Example: '}
                    {ar ? section.exampleAr : (section.exampleEn ?? section.exampleAr)}
                  </p>
                )}
              </section>
            ))}
          </div>
          {activeLesson.alphabetChart && phase === 'explain' && (
            <div className="mt-5">
              <h2 className="font-extrabold text-teal-800">
                🔤 {ar ? 'لوحة الحروف الأبجدية — اضغط على أي حرف لتسمع نطقه من بوبي' : 'Alphabet board — tap any letter to hear Bobby pronounce it'}
              </h2>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {ARABIC_ALPHABET.map((l) => (
                  <button
                    key={l.letter}
                    type="button"
                    onClick={() => { narratorRef.current?.stop(); speakText(ar ? letterSayAr(l) : letterSayEn(l), lang); }}
                    className="rounded-2xl bg-gradient-to-br from-teal-50 to-purple-50 p-3 text-center shadow-sm ring-1 ring-teal-100 transition hover:-translate-y-0.5"
                    aria-label={ar ? `حرف ${l.nameAr}، ${l.wordPlainAr}` : `${l.nameEn}, ${l.meaningEn}`}
                  >
                    <span className="block text-3xl font-black text-purple-700">{l.letter}</span>
                    <span className="block text-2xl">{l.emoji}</span>
                    <span className="block text-xs font-extrabold text-slate-700">{l.wordPlainAr}</span>
                    <span className="block text-[11px] font-bold text-purple-600">🔊 {l.soundAr}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm font-bold text-slate-500">
                {ar
                  ? '🎙️ لتتدرّب على النطق بصوتك، العب «مغامرة بوبي في عالم الحروف» من قسم المغامرات: سبعة حروف في كل مرحلة مع تدريب بالميكروفون.'
                  : "🎙️ To practise pronouncing aloud, play Bobby's Land of Letters adventure: seven letters per stage with microphone practice."}
              </p>
            </div>
          )}
        </div>

        {phase === 'explain' ? (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              narratorRef.current?.stop();
              setPhase('practice');
              window.scrollTo({ top: 0 });
            }}
            className="w-full rounded-3xl bg-emerald-700 px-6 py-4 text-lg font-extrabold text-white shadow hover:bg-emerald-800"
          >
            ✏️ {ar ? 'فهمت الشرح — ابدأ التدريب' : 'I understood — start practice'}
          </button>
        ) : (
        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900">
              ✏️ {ar ? 'تدرّب مع بوبي' : 'Practice with Bobby'}
            </h2>
            <button
              type="button"
              onClick={() => setPhase('explain')}
              className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-700"
            >
              📖 {ar ? 'ارجع للشرح' : 'Back to explanation'}
            </button>
          </div>
          {activeLesson.questions.map((q, idx) => {
            const opts = ar ? q.optionsAr : (q.optionsEn ?? q.optionsAr);
            const selected = answers[q.id];
            return (
              <div key={q.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="font-bold leading-8 text-slate-800">
                  {idx + 1}. {ar ? q.promptAr : (q.promptEn ?? q.promptAr)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {opts.map((opt, optIdx) => {
                    const isSelected = selected === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls = 'bg-white text-slate-700 hover:bg-purple-50';
                    if (checked && isCorrect) cls = 'bg-emerald-600 text-white';
                    else if (checked && isSelected) cls = 'bg-rose-500 text-white';
                    else if (isSelected) cls = 'bg-purple-600 text-white';
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={checked}
                        onClick={() => {
                          playClickSound();
                          setAnswers((a) => ({ ...a, [q.id]: optIdx }));
                        }}
                        className={`rounded-xl px-4 py-2 text-sm font-bold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {checked && (
                  <p
                    className={`mt-2 text-sm font-bold ${selected === q.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`}
                  >
                    {selected === q.correctIndex ? '✅ ' : '❌ '}
                    {ar ? q.explanationAr : (q.explanationEn ?? q.explanationAr)}
                  </p>
                )}
              </div>
            );
          })}

          {!checked ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => void checkAnswers()}
              className="rounded-2xl bg-emerald-700 px-6 py-3 font-bold text-white shadow hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {ar ? 'تحقق من الإجابات' : 'Check answers'}
            </button>
          ) : (
            result && (
              <div className="space-y-4">
              <BobbyGuide moment={result.score >= 50 ? 'correct' : 'wrong'} seed={result.score} />
              {result.score === 100 && <BobbyCelebration seed={activeLesson.id.length} title={ar ? '🎉 درس مكتمل بامتياز!' : '🎉 Lesson completed perfectly!'} />}
              <BobbyGuide moment="tip" seed={activeLesson.id.length} size={64} />
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
                <div>
                  <div className="text-lg font-extrabold text-emerald-800">
                    {ar ? `نتيجتك: ${result.score}%` : `Your score: ${result.score}%`}{' '}
                    {result.score === 100 ? '🎉' : result.score >= 50 ? '👏' : '💪'}
                  </div>
                  <div className="text-sm font-semibold text-emerald-700">
                    {result.points > 0
                      ? ar
                        ? `حصلت على ${result.points} نقطة ⭐`
                        : `You earned ${result.points} points ⭐`
                      : ar
                        ? 'أحسنت! راجع الشرح وحاول مرة أخرى'
                        : 'Well done! Review the lesson and try again'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setAnswers({}); setChecked(false); setResult(null); setPhase('practice'); }}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white"
                  >
                    {ar ? 'إعادة المحاولة' : 'Retry'}
                  </button>
                  <button
                    type="button"
                    onClick={backToList}
                    className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm"
                  >
                    {ar ? 'درس آخر' : 'Another lesson'}
                  </button>
                </div>
              </div>
              </div>
            )
          )}
        </div>
        )}
      </div>
    );
  }

  // ---------- Browse ----------
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-teal-500 to-emerald-600 p-5 text-white shadow-md">
        <BobbyMascot mood="reading" size={72} />
        <div>
          <h1 className="text-2xl font-extrabold">📚 {ar ? 'الدروس التعليمية' : 'Lessons'}</h1>
          <p className="text-sm font-semibold text-teal-50">
            {ar
              ? 'عربي ورياضيات من السنة التحضيرية إلى السنة السادسة، على المنهج التونسي'
              : 'Arabic & Mathematics, kindergarten to grade 6, Tunisian curriculum'}
          </p>
          <p className="mt-1 text-xs font-bold text-amber-200">
            ✅ {ar ? `أكملت ${doneCount} من ${ALL_LESSONS.length} درسًا` : `Completed ${doneCount} of ${ALL_LESSONS.length} lessons`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={ar ? 'المادة' : 'Subject'}>
        {LESSON_SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={subject === s.id}
            onClick={() => {
              playClickSound();
              setSubject(s.id);
            }}
            className={`rounded-2xl px-5 py-2.5 font-extrabold shadow-sm transition ${
              subject === s.id ? 'bg-purple-600 text-white' : 'bg-white text-slate-700 hover:bg-purple-50'
            }`}
          >
            {s.emoji} {ar ? s.labelAr : s.labelEn}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" aria-label={ar ? 'السنة الدراسية' : 'Grade'}>
        {LESSON_GRADES.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={grade === g.id}
            onClick={() => {
              playClickSound();
              setGrade(g.id);
            }}
            className={`rounded-2xl px-4 py-2 text-sm font-bold shadow-sm transition ${
              grade === g.id ? 'bg-emerald-700 text-white' : 'bg-white text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {g.emoji} {ar ? g.labelAr : g.labelEn}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {lessons.map((lesson) => {
          const done = completions[lesson.id];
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
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    ✅ {done.score}%
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    +{lesson.rewardPoints} ⭐
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-lg font-extrabold text-slate-900">
                {ar ? lesson.titleAr : lesson.titleEn}
              </h2>
              <p className="mt-1 text-sm font-semibold leading-7 text-slate-500">
                🎯 {ar ? lesson.objectiveAr : lesson.objectiveEn}
              </p>
              <p className="mt-2 text-xs font-bold text-purple-600">
                ✏️ {lesson.questions.length} {ar ? 'أسئلة تدريبية' : 'practice questions'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
