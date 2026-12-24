import { BobbyMascot, type BobbyMood } from '../../components/ui';
import { useAppStore } from '../../store/useAppStore';
import { speakText } from '../../utils/speak';
import { playClickSound } from '../../utils/sound';
import { ageBandFor, bobbyLine, daySeed, type BobbyMoment } from './bobbyLines';

interface BobbyGuideProps {
  moment: BobbyMoment;
  mood?: BobbyMood;
  /** Override the automatic age-adapted line. */
  text?: string;
  seed?: number;
  size?: number;
  /** Show 🔊 button so Bobby says the line aloud (replayable). */
  speakable?: boolean;
  className?: string;
}

const MOOD_FOR: Record<BobbyMoment, BobbyMood> = {
  greeting: 'happy',
  lessonIntro: 'reading',
  correct: 'encouraging',
  wrong: 'sad-gentle',
  celebrate: 'celebrating',
  tip: 'thinking',
  adventure: 'happy',
  story: 'reading',
};

/** Bobby with a speech bubble — the same character everywhere in the app. */
export function BobbyGuide({ moment, mood, text, seed, size = 84, speakable = true, className = '' }: BobbyGuideProps) {
  const { lang, activeChild, soundMuted } = useAppStore();
  const ar = lang === 'ar';
  const band = ageBandFor(activeChild?.ageGroup);
  const line = text ?? bobbyLine(moment, band, lang, seed ?? daySeed());
  return (
    <div className={`flex items-center gap-3 ${className}`} role="note" aria-label={ar ? 'بوبي يقول' : 'Bobby says'}>
      <BobbyMascot mood={mood ?? MOOD_FOR[moment]} size={size} className="shrink-0" />
      <div className="relative flex-1 rounded-3xl rounded-ss-md bg-white p-4 shadow-sm ring-1 ring-purple-100">
        <p className="font-bold leading-8 text-slate-800">{line}</p>
        {speakable && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              speakText(line.replace(/[🦉🎉⭐💛💪🗺️📖🔊]/g, ''), lang);
            }}
            className="mt-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-extrabold text-purple-700 hover:bg-purple-100"
            aria-label={ar ? 'اسمع بوبي' : 'Hear Bobby'}
          >
            🔊 {soundMuted ? (ar ? 'الصوت متوقف' : 'Sound off') : ar ? 'اسمع بوبي' : 'Hear Bobby'}
          </button>
        )}
      </div>
    </div>
  );
}

/** Full celebration card shown after a real achievement. */
export function BobbyCelebration({ title, subtitle, seed = 0 }: { title: string; subtitle?: string; seed?: number }) {
  const { lang, activeChild } = useAppStore();
  const band = ageBandFor(activeChild?.ageGroup);
  const praise = bobbyLine('celebrate', band, lang, seed);
  return (
    <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-purple-50 p-5 text-center shadow-sm ring-1 ring-amber-200">
      <BobbyMascot mood="celebrating" size={110} className="mx-auto" />
      <p className="mt-1 text-xl font-black text-slate-900">{title}</p>
      <p className="mt-1 font-bold text-purple-700">{praise}</p>
      {subtitle && <p className="mt-1 text-sm font-semibold text-slate-600">{subtitle}</p>}
    </div>
  );
}
