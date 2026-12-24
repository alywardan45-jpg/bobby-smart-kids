import { useEffect, useMemo, useRef, useState } from 'react';
import { BobbyMascot } from '../../components/ui';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { transcribeAudio } from '../../integrations/elevenlabs/client';
import { useAppStore } from '../../store/useAppStore';
import { speakText, stopSpeaking } from '../../utils/speak';
import { playClickSound, playErrorSound, playSuccessChime } from '../../utils/sound';
import { AGE_BANDS, ageBandFor } from '../bobby-character/bobbyLines';
import { BobbyCelebration, BobbyGuide } from '../bobby-character/BobbyGuide';
import { ADVENTURES, stageQuestions, type Adventure, type AdventureStage } from './adventuresData';
import { arabicAnswerMatches } from './arabicAlphabet';
import {
  adventureDone,
  adventureStars,
  isRecommended,
  isStageUnlocked,
  loadAdventureProgress,
  saveStageCompletion,
  starsForScore,
  totalStars,
  type AdventureProgress,
} from './adventuresLogic';

const stars = (n: number) => '⭐'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));

export default function AdventuresView() {
  const { lang, activeChild, refreshChild, soundMuted, setSoundMuted } = useAppStore();
  const ar = lang === 'ar';
  const [progress, setProgress] = useState<AdventureProgress>({});
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [stage, setStage] = useState<AdventureStage | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [phase, setPhase] = useState<'explain' | 'practice'>('explain');
  const [result, setResult] = useState<{ score: number; stars: number; points: number } | null>(null);
  const [saidWords, setSaidWords] = useState<Record<string, boolean>>({});
  const [micState, setMicState] = useState<'idle' | 'recording' | 'checking' | 'error'>('idle');
  const [micWord, setMicWord] = useState('');
  const [typed, setTyped] = useState<Record<string, string>>({});
  const recorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => setProgress(loadAdventureProgress(activeChild?.id)), [activeChild?.id]);
  useEffect(() => () => stopSpeaking(), []);

  const band = ageBandFor(activeChild?.ageGroup);
  const bandInfo = AGE_BANDS.find((b) => b.id === band);

  const openStage = (adv: Adventure, st: AdventureStage) => {
    playClickSound();
    stopSpeaking();
    setAdventure(adv);
    setStage(st);
    setPhase('explain');
    setAnswers({});
    setChecked(false);
    setResult(null);
    setSaidWords({});
    setTyped({});
    setMicState('idle');
    window.scrollTo({ top: 0 });
  };

  const questions = useMemo(() => (stage ? stageQuestions(stage) : []), [stage]);
  const pronounceDone = !stage?.pronounce || stage.pronounce.every((p) => saidWords[p.word]);
  const allAnswered = questions.every((q) => answers[q.id] !== undefined) && pronounceDone;

  const check = async () => {
    if (!stage || !adventure) return;
    const correct = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 100;
    const earnedStars = starsForScore(score);
    setChecked(true);
    if (score >= 50) playSuccessChime();
    else playErrorSound();
    let points = 0;
    if (activeChild && !progress[stage.id] && score > 0) {
      points = Math.round((score / 100) * stage.rewardPoints);
      const nextProgress = { ...progress, [stage.id]: { score, stars: earnedStars, pointsAwarded: points, completedAt: Date.now() } };
      const finishedAdventure = adventureDone(adventure.stages.map((s) => s.id), nextProgress);
      if (points > 0) {
        await awardPointsAndCheckAchievements(
          activeChild.id,
          points,
          finishedAdventure ? `adventure_${adventure.id}` : undefined,
        );
        await refreshChild();
      }
    }
    if (activeChild) {
      setProgress(
        saveStageCompletion(activeChild.id, stage.id, {
          score, stars: earnedStars, pointsAwarded: points, completedAt: Date.now(),
        }),
      );
    }
    setResult({ score, stars: earnedStars, points });
  };

  // --- Pronunciation: record -> existing ElevenLabs STT endpoint ---
  const recordWord = async (word: string, wordLang: 'ar' | 'en' = 'en') => {
    setMicWord(word);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setMicState('checking');
        try {
          const text = await transcribeAudio(new Blob(chunks, { type: recorder.mimeType }), wordLang);
          const ok = wordLang === 'ar'
            ? arabicAnswerMatches(text, word)
            : text.toLowerCase().replace(/[^a-z]/g, '').includes(word);
          if (ok) {
            setSaidWords((s) => ({ ...s, [word]: true }));
            playSuccessChime();
          } else playErrorSound();
          setMicState(ok ? 'idle' : 'error');
        } catch {
          setMicState('error');
        }
      };
      recorder.start();
      setMicState('recording');
      window.setTimeout(() => recorder.state !== 'inactive' && recorder.stop(), 3500);
    } catch {
      setMicState('error');
    }
  };

  // ---------- Stage view ----------
  if (adventure && stage) {
    const stageIds = adventure.stages.map((s) => s.id);
    const idx = stageIds.indexOf(stage.id);
    const nextStage = adventure.stages[idx + 1];
    const finishedAll = result !== null && adventureDone(stageIds, progress);
    return (
      <div className="space-y-5">
        <button type="button" onClick={() => { stopSpeaking(); setStage(null); }} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-purple-50">
          {ar ? '→ مراحل المغامرة' : '← Adventure stages'}
        </button>

        <BobbyGuide moment="adventure" text={ar ? stage.introAr : stage.introEn} />

        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {stage.image && <img src={stage.image} alt={ar ? stage.titleAr : stage.titleEn} className="aspect-[4/3] w-full object-cover" loading="lazy" />}
          <div className="p-6">
            <h1 className="text-2xl font-extrabold text-slate-900">{stage.emoji} {ar ? stage.titleAr : stage.titleEn}</h1>
            <p className="mt-1 text-xs font-bold text-purple-600">
              {ar ? adventure.titleAr : adventure.titleEn} · {ar ? `المرحلة ${idx + 1} من ${adventure.stages.length}` : `Stage ${idx + 1} of ${adventure.stages.length}`}
            </p>
            {(ar ? stage.bodyAr : stage.bodyEn)?.map((p, i) => (
              <p key={i} className="mt-3 leading-8 text-slate-700">{p}</p>
            ))}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => speakText([ar ? stage.introAr : stage.introEn, ...((ar ? stage.bodyAr : stage.bodyEn) ?? [])].join('. '), lang)} className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-purple-700">
                🔊 {ar ? 'اسمع الشرح من بوبي' : 'Hear Bobby explain'}
              </button>
              <button type="button" onClick={() => { stopSpeaking(); speakText([ar ? stage.introAr : stage.introEn, ...((ar ? stage.bodyAr : stage.bodyEn) ?? [])].join('. '), lang); }} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-purple-700 shadow-sm ring-1 ring-purple-200">
                🔁 {ar ? 'إعادة سماع الشرح' : 'Replay explanation'}
              </button>
              <button type="button" onClick={() => setSoundMuted(!soundMuted)} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
                {soundMuted ? (ar ? '🔇 الصوت متوقف — شغّله' : '🔇 Sound off — turn on') : ar ? '🔊 الصوت يعمل — أوقفه' : '🔊 Sound on — mute'}
              </button>
            </div>

            {stage.cards && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stage.cards.map((card) => (
                  <button key={card.labelAr} type="button" onClick={() => speakText(ar ? card.sayAr : card.sayEn, lang)} className="rounded-3xl bg-gradient-to-br from-teal-50 to-purple-50 p-4 text-center shadow-sm ring-1 ring-teal-100 transition hover:-translate-y-0.5">
                    <span className="text-4xl">{card.emoji}</span>
                    <span className="mt-1 block font-extrabold text-slate-800">{ar ? card.labelAr : card.labelEn}</span>
                    {(ar ? card.factAr : card.factEn) && <span className="block text-xs font-semibold text-slate-500">{ar ? card.factAr : card.factEn}</span>}
                    <span className="mt-1 block text-xs font-bold text-purple-600">🔊 {ar ? 'اضغط لتسمع' : 'Tap to hear'}</span>
                  </button>
                ))}
              </div>
            )}

            {stage.pronounce && (
              <div className="mt-5 space-y-3">
                {stage.pronounce.map((p) => {
                  const pLang = p.lang ?? 'en';
                  const typedOk = () =>
                    pLang === 'ar'
                      ? arabicAnswerMatches(typed[p.word] ?? '', p.word)
                      : (typed[p.word] ?? '').trim().toLowerCase() === p.word;
                  return (
                  <div key={p.word} className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <span className="text-4xl">{p.emoji}</span>
                    <div className="min-w-28">
                      <div className="text-xl font-black text-slate-900" dir={pLang === 'ar' ? 'rtl' : 'ltr'}>{p.word}</div>
                      <div className="text-xs font-bold text-slate-500">{p.hintAr}</div>
                    </div>
                    <button type="button" onClick={() => speakText(p.say ?? p.word, pLang)} className="rounded-xl bg-purple-600 px-3 py-2 text-sm font-bold text-white">🔊 {ar ? 'اسمع بوبي' : 'Hear Bobby'}</button>
                    <button type="button" disabled={micState === 'recording' || micState === 'checking'} onClick={() => void recordWord(p.word, pLang)} className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">
                      🎙️ {micState === 'recording' && micWord === p.word ? (ar ? 'أستمع إليك...' : 'Listening...') : micState === 'checking' && micWord === p.word ? (ar ? 'أتحقق...' : 'Checking...') : ar ? 'انطقها بنفسك' : 'Say it yourself'}
                    </button>
                    {saidWords[p.word] ? (
                      <span className="font-extrabold text-emerald-600">✅ {ar ? 'نطق رائع يا بطل!' : 'Great pronunciation!'}</span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <input value={typed[p.word] ?? ''} onChange={(e) => setTyped((t) => ({ ...t, [p.word]: e.target.value }))} placeholder={ar ? 'أو اكتبها هنا' : 'or type it'} className="w-32 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold" dir={pLang === 'ar' ? 'rtl' : 'ltr'} />
                        <button type="button" onClick={() => { if (typedOk()) { setSaidWords((s) => ({ ...s, [p.word]: true })); playSuccessChime(); } else playErrorSound(); }} className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white">{ar ? 'تحقق' : 'Check'}</button>
                      </span>
                    )}
                  </div>
                  );
                })}
                {micState === 'error' && (
                  <p className="text-sm font-bold text-amber-700">
                    {ar ? 'لم أسمعك جيداً أو الميكروفون غير متاح — جرّب مرة أخرى أو اكتب الكلمة في المربع.' : 'I could not hear you or the mic is unavailable — try again or type the word.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {phase === 'explain' ? (
          <button
            type="button"
            onClick={() => { playClickSound(); stopSpeaking(); setPhase('practice'); window.scrollTo({ top: 0 }); }}
            className="w-full rounded-3xl bg-emerald-700 px-6 py-4 text-lg font-extrabold text-white shadow hover:bg-emerald-800"
          >
            ✏️ {ar ? 'فهمت الشرح — ابدأ أسئلة بوبي' : "I understood — start Bobby's questions"}
          </button>
        ) : (
        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900">✏️ {ar ? 'أسئلة بوبي' : "Bobby's questions"}</h2>
            <button type="button" onClick={() => setPhase('explain')} className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-700">
              📖 {ar ? 'ارجع للشرح' : 'Back to explanation'}
            </button>
          </div>
          {questions.map((q, qi) => {
            const opts = ar ? q.optionsAr : (q.optionsEn ?? q.optionsAr);
            const selected = answers[q.id];
            return (
              <div key={q.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold leading-8 text-slate-800">{qi + 1}. {ar ? q.promptAr : (q.promptEn ?? q.promptAr)}</p>
                  <button type="button" onClick={() => speakText(ar ? q.promptAr : (q.promptEn ?? q.promptAr), lang)} className="shrink-0 rounded-full bg-purple-50 px-3 py-1 text-xs font-extrabold text-purple-700" aria-label={ar ? 'اسمع السؤال' : 'Hear the question'}>
                    🔊 {ar ? 'اسمع السؤال' : 'Hear it'}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {opts.map((opt, oi) => {
                    let cls = 'bg-white text-slate-700 hover:bg-purple-50';
                    if (checked && oi === q.correctIndex) cls = 'bg-emerald-600 text-white';
                    else if (checked && selected === oi) cls = 'bg-rose-500 text-white';
                    else if (selected === oi) cls = 'bg-purple-600 text-white';
                    return (
                      <button key={oi} type="button" disabled={checked} onClick={() => { playClickSound(); setAnswers((a) => ({ ...a, [q.id]: oi })); }} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${cls}`}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {checked && (
                  <p className={`mt-2 text-sm font-bold ${selected === q.correctIndex ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {selected === q.correctIndex ? '✅ ' : '💛 '}{ar ? q.explanationAr : (q.explanationEn ?? q.explanationAr)}
                  </p>
                )}
              </div>
            );
          })}

          {!checked ? (
            <button type="button" disabled={!allAnswered} onClick={() => void check()} className="rounded-2xl bg-emerald-700 px-6 py-3 font-bold text-white shadow hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40">
              {ar ? 'تحقق من الإجابات' : 'Check answers'}
            </button>
          ) : result && (
            <div className="space-y-4">
              <BobbyGuide moment={result.score >= 50 ? 'correct' : 'wrong'} seed={result.score} />
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
                <div>
                  <div className="text-lg font-extrabold text-emerald-800">{ar ? `نتيجتك: ${result.score}%` : `Your score: ${result.score}%`} <span aria-label={`${result.stars} stars`}>{stars(result.stars)}</span></div>
                  <div className="text-sm font-semibold text-emerald-700">
                    {result.points > 0 ? (ar ? `حصلت على ${result.points} نقطة ⭐` : `You earned ${result.points} points ⭐`) : ar ? 'أحسنت! المرحلة التالية مفتوحة الآن' : 'Well done! The next stage is now unlocked'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openStage(adventure, stage)} className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm">{ar ? 'إعادة المحاولة' : 'Retry'}</button>
                  {nextStage && (
                    <button type="button" onClick={() => openStage(adventure, nextStage)} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">
                      {ar ? 'المرحلة التالية ←' : 'Next stage →'}
                    </button>
                  )}
                </div>
              </div>
              {finishedAll && (
                <BobbyCelebration
                  seed={adventure.id.length}
                  title={ar ? `🏅 ${adventure.medalAr}` : `🏅 ${adventure.medalEn}`}
                  subtitle={ar ? `أكملت «${adventure.titleAr}» كلها يا ${activeChild?.name ?? 'بطل'}! شهادتك محفوظة في إنجازاتي.` : `You completed the whole adventure! Your certificate is saved in Achievements.`}
                />
              )}
            </div>
          )}
        </div>
        )}
      </div>
    );
  }

  // ---------- Adventure detail (stage map) ----------
  if (adventure) {
    const stageIds = adventure.stages.map((s) => s.id);
    const done = adventureDone(stageIds, progress);
    return (
      <div className="space-y-5">
        <button type="button" onClick={() => setAdventure(null)} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-purple-50">
          {ar ? '→ كل المغامرات' : '← All adventures'}
        </button>
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <img src={adventure.cover} alt={ar ? adventure.titleAr : adventure.titleEn} className="aspect-[16/7] w-full object-cover" />
          <div className="p-6">
            <h1 className="text-2xl font-extrabold text-slate-900">{adventure.emoji} {ar ? adventure.titleAr : adventure.titleEn}</h1>
            <p className="mt-1 font-semibold text-slate-600">{ar ? adventure.descriptionAr : adventure.descriptionEn}</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={adventureStars(stageIds, progress)} aria-valuemax={stageIds.length * 3}>
              <div className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-500 transition-all" style={{ width: `${(adventureStars(stageIds, progress) / (stageIds.length * 3)) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs font-bold text-amber-600">⭐ {adventureStars(stageIds, progress)} / {stageIds.length * 3} {ar ? 'نجوم' : 'stars'}{done ? ` · 🏅 ${ar ? adventure.medalAr : adventure.medalEn}` : ''}</p>
          </div>
        </div>
        <BobbyGuide moment="adventure" seed={adventure.id.length} />
        <div className="space-y-3">
          {adventure.stages.map((st, i) => {
            const unlocked = isStageUnlocked(stageIds, i, progress);
            const comp = progress[st.id];
            return (
              <button key={st.id} type="button" disabled={!unlocked} onClick={() => openStage(adventure, st)} className={`flex w-full items-center gap-4 rounded-3xl p-5 text-start shadow-sm transition ${unlocked ? 'bg-white hover:-translate-y-0.5 hover:shadow-lg' : 'cursor-not-allowed bg-slate-100 opacity-60'}`}>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-purple-100 text-3xl">{unlocked ? st.emoji : '🔒'}</span>
                <span className="flex-1">
                  <span className="block font-extrabold text-slate-900">{ar ? `المرحلة ${i + 1}: ${st.titleAr}` : `Stage ${i + 1}: ${st.titleEn}`}</span>
                  <span className="block text-xs font-bold text-slate-500">
                    {comp ? `${stars(comp.stars)} · ${comp.score}%` : unlocked ? (ar ? `+${st.rewardPoints} ⭐ عند الإكمال` : `+${st.rewardPoints} ⭐ on completion`) : ar ? 'أكمل المرحلة السابقة لفتحها' : 'Complete the previous stage to unlock'}
                  </span>
                </span>
                <span className="text-xl">{comp ? '✅' : unlocked ? (ar ? '←' : '→') : ''}</span>
              </button>
            );
          })}
        </div>
        {done && (
          <BobbyCelebration seed={adventure.id.length} title={ar ? `🏅 ${adventure.medalAr}` : `🏅 ${adventure.medalEn}`} subtitle={ar ? 'شهادتك محفوظة في قسم إنجازاتي 🎓' : 'Your certificate is saved in Achievements 🎓'} />
        )}
      </div>
    );
  }

  // ---------- Adventures home ----------
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-purple-600 to-teal-600 p-5 text-white shadow-md">
        <BobbyMascot mood="happy" size={76} />
        <div>
          <h1 className="text-2xl font-extrabold">🗺️ {ar ? 'مغامرات بوبي' : "Bobby's Adventures"}</h1>
          <p className="text-sm font-semibold text-purple-50">
            {ar ? `عالمك التعليمي مع بوبي — مناسب لعمرك (${bandInfo?.labelAr}): ${bandInfo?.focusAr}` : `Your learning world with Bobby — for your age (${bandInfo?.labelEn}): ${bandInfo?.focusEn}`}
          </p>
          <p className="mt-1 text-xs font-bold text-amber-200">⭐ {ar ? `نجومك في المغامرات: ${totalStars(progress)}` : `Your adventure stars: ${totalStars(progress)}`} · 🏅 {activeChild?.level ?? 1} {ar ? 'مستوى' : 'level'} · {activeChild?.points ?? 0} {ar ? 'نقطة' : 'points'}</p>
        </div>
      </div>

      <BobbyGuide moment="greeting" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADVENTURES.map((adv) => {
          const stageIds = adv.stages.map((s) => s.id);
          const doneCount = stageIds.filter((id) => progress[id]).length;
          const recommended = isRecommended(adv.ageBands, activeChild?.ageGroup);
          return (
            <button key={adv.id} type="button" onClick={() => { playClickSound(); setAdventure(adv); window.scrollTo({ top: 0 }); }} className="overflow-hidden rounded-3xl bg-white text-start shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <img src={adv.cover} alt={ar ? adv.titleAr : adv.titleEn} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-extrabold leading-7 text-slate-900">{adv.emoji} {ar ? adv.titleAr : adv.titleEn}</h2>
                  {recommended && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-extrabold text-emerald-700">{ar ? 'مناسبة لعمرك' : 'For your age'}</span>}
                </div>
                <p className="mt-1 text-sm font-semibold leading-7 text-slate-500">{ar ? adv.descriptionAr : adv.descriptionEn}</p>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-l from-amber-400 to-emerald-500" style={{ width: `${(doneCount / stageIds.length) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs font-bold text-slate-500">
                  {doneCount}/{stageIds.length} {ar ? 'مراحل' : 'stages'} · ⭐ {adventureStars(stageIds, progress)}/{stageIds.length * 3}
                  {adventureDone(stageIds, progress) ? ` · 🏅 ${ar ? adv.medalAr : adv.medalEn}` : ''}
                </p>
                <p className="mt-1 text-[11px] font-bold text-purple-500">
                  {adv.ageBands.map((b) => AGE_BANDS.find((x) => x.id === b)?.[ar ? 'labelAr' : 'labelEn']).join(' · ')}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
