import { useEffect, useState } from 'react';
import { db } from '../../database/db';
import { submitQuizAttempt } from '../../engines/rewards';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound, playErrorSound, playSuccessChime } from '../../utils/sound';
import { BobbyGuide } from '../bobby-character/BobbyGuide';
import type { Quiz, QuizAttempt } from '../../types/models';

export default function QuizzesView() {
  const { lang, activeChild, selectedQuizId, refreshChild } = useAppStore();
  const ar = lang === 'ar';
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [history, setHistory] = useState<QuizAttempt[]>([]);

  const loadHistory = () => {
    if (activeChild) {
      db.quizAttempts.where('childId').equals(activeChild.id).reverse().limit(5).toArray().then(setHistory);
    }
  };

  useEffect(() => {
    db.quizzes.toArray().then((list) => {
      setQuizzes(list);
      const found = selectedQuizId ? list.find((q) => q.id === selectedQuizId) : list[0];
      if (found) setActiveQuiz(found);
    });
    loadHistory();
  }, [selectedQuizId, activeChild]);

  const handleSubmit = async () => {
    if (!activeQuiz || !activeChild) return;
    // Reflection questions (acceptAny) take every option as correct: score them
    // with the stored key, while the UI still shows the option the child picked.
    const scoringAnswers = { ...answers };
    for (const q of activeQuiz.questions) {
      if (q.acceptAny && answers[q.id]) scoringAnswers[q.id] = q.correctAnswer;
    }
    const res = await submitQuizAttempt(activeChild.id, activeQuiz, scoringAnswers);
    setAttempt(res);
    if (res.score >= 50) playSuccessChime();
    else playErrorSound();
    await refreshChild();
    loadHistory();
  };

  return (
    <div className="quiz-view space-y-6">
      <div className="flex flex-wrap gap-2">
        {quizzes.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              playClickSound();
              setActiveQuiz(q);
              setAnswers({});
              setAttempt(null);
            }}
            className={`rounded-2xl px-4 py-2 text-sm font-bold ${
              activeQuiz?.id === q.id ? 'bg-emerald-700 text-white shadow' : 'bg-white text-slate-700'
            }`}
          >
            ❓ {ar ? q.titleAr : q.titleEn}
          </button>
        ))}
      </div>

      {activeQuiz && (
        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">
              {ar ? activeQuiz.titleAr : activeQuiz.titleEn}
            </h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              +{activeQuiz.rewardPoints} ⭐
            </span>
          </div>

          {activeQuiz.questions.map((q, idx) => {
            const opts = ar ? q.optionsAr ?? [] : q.optionsEn ?? [];
            const selected = answers[q.id] ?? '';
            const isCorrect = attempt && selected.trim() === q.correctAnswer.trim();
            const reflectionComment = q.acceptAny
              ? ar
                ? q.optionCommentsAr?.[selected]
                : q.optionCommentsEn?.[selected]
              : undefined;

            return (
              <div key={q.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="font-bold text-slate-800">
                  {idx + 1}. {ar ? q.promptAr : q.promptEn}
                </p>

                {q.acceptAny && (
                  <p className="mt-1 text-xs font-bold text-purple-600">
                    {ar ? 'كل الإجابات مقبولة — اختر ما يناسبك 💬' : 'Every answer is welcome — pick what fits you 💬'}
                  </p>
                )}

                {q.type === 'fill_blank' ? (
                  <input
                    value={selected}
                    disabled={Boolean(attempt)}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    placeholder={ar ? 'اكتب الإجابة هنا...' : 'Type your answer...'}
                    className="mt-3 w-full max-w-xs rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"
                  />
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {opts.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(attempt)}
                        onClick={() => {
                          playClickSound();
                          setAnswers((a) => ({ ...a, [q.id]: opt }));
                        }}
                        className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                          selected === opt ? 'bg-purple-600 text-white' : 'bg-white text-slate-700 hover:bg-purple-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {attempt && (
                  <p
                    className={`mt-2 text-xs font-bold ${
                      q.acceptAny ? 'text-purple-600' : isCorrect ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {q.acceptAny ? '💬 ' : isCorrect ? '✅ ' : '❌ '}
                    {reflectionComment ?? (ar ? q.explanationAr : q.explanationEn)}
                  </p>
                )}
              </div>
            );
          })}

          {!attempt ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-2xl bg-emerald-700 px-6 py-3 font-bold text-white shadow hover:bg-emerald-800"
            >
              {ar ? 'تحقق من الإجابات' : 'Submit Answers'}
            </button>
          ) : (
            <div className="space-y-4">
            <BobbyGuide moment={attempt.score >= 50 ? 'celebrate' : 'wrong'} seed={attempt.score} />
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
              <div>
                <div className="text-lg font-extrabold text-emerald-800">
                  {ar
                    ? `نتيجتك: ${attempt.score}% (${attempt.correctCount}/${attempt.totalQuestions})`
                    : `Score: ${attempt.score}% (${attempt.correctCount}/${attempt.totalQuestions})`}
                </div>
                <div className="text-sm font-semibold text-emerald-700">
                  {ar ? `حصلت على ${attempt.pointsAwarded} نقطة ⭐` : `Earned ${attempt.pointsAwarded} points ⭐`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setAttempt(null);
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white"
              >
                {ar ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-extrabold text-slate-800">📊 {ar ? 'سجل الاختبارات السابقة' : 'Past Quiz Attempts'}</h3>
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-xs font-bold">
                <span>{h.quizId}</span>
                <span>{h.score}% (+{h.pointsAwarded} ⭐)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
