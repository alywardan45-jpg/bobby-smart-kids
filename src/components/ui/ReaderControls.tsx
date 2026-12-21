import type { Lang } from '../../types/models';
import { Button } from './Button';
import { IconButton } from './IconButton';

export type ReadAloudState = 'idle' | 'loading' | 'speaking' | 'paused' | 'error' | 'unavailable';

interface ReaderControlsProps {
  lang: Lang;
  speechState: ReadAloudState;
  isLastPage: boolean;
  completed: boolean;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleSpeak: () => void;
  onFinish: () => void;
  /** Restart narration of the current page from the beginning. */
  onReplay?: () => void;
  /** Switch narration/UI language (ar <-> en) and re-read in it. */
  onToggleLang?: () => void;
}

const SPEECH_COPY: Record<
  ReadAloudState,
  { ar: string; en: string; icon: string; ring: boolean; pressed: boolean }
> = {
  idle: { ar: 'اقرأ لي', en: 'Read aloud', icon: '▶', ring: false, pressed: false },
  speaking: { ar: 'إيقاف مؤقت', en: 'Pause reading', icon: '⏸', ring: true, pressed: true },
  loading: { ar: 'جاري تجهيز الصوت…', en: 'Preparing audio…', icon: '⏳', ring: true, pressed: true },
  paused: { ar: 'استكمال القراءة', en: 'Resume reading', icon: '▶', ring: false, pressed: false },
  error: { ar: 'حاول القراءة مرة أخرى', en: 'Retry reading', icon: '↻', ring: false, pressed: false },
  unavailable: {
    ar: 'خدمة الصوت غير متاحة الآن',
    en: 'Voice service unavailable right now',
    icon: '▶',
    ring: false,
    pressed: false,
  },
};

/**
 * Reader transport: previous / read-aloud / next, or the finish action on the
 * last page. Read-aloud exposes idle, speaking (pause + pulse) and unavailable
 * states; the 72px circle is --teal-700 (AA with the white icon).
 */
export function ReaderControls({
  lang,
  speechState,
  isLastPage,
  completed,
  prevDisabled,
  nextDisabled,
  onPrev,
  onNext,
  onToggleSpeak,
  onFinish,
  onReplay,
  onToggleLang,
}: ReaderControlsProps) {
  const ar = lang === 'ar';
  const copy = SPEECH_COPY[speechState];
  const speechLabel = ar ? copy.ar : copy.en;
  const speaking = speechState === 'speaking';

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4">
      <IconButton
        size={56}
        label={ar ? 'الصفحة السابقة' : 'Previous page'}
        disabled={prevDisabled}
        onClick={onPrev}
      >
        <span className="icon-dir inline-block text-xl" aria-hidden="true">
          ←
        </span>
      </IconButton>

      {isLastPage ? (
        <Button
          variant="primary"
          size="lg"
          onClick={onFinish}
          className="flex-1"
          style={{ minHeight: '60px', backgroundColor: 'var(--mint-700)' }}
        >
          {completed
            ? ar
              ? '✓ تمت القراءة'
              : '✓ Completed'
            : ar
              ? 'أنهيت الكتاب! 🎉'
              : 'Finish Book! 🎉'}
        </Button>
      ) : (
        <button
          type="button"
          disabled={speechState === 'unavailable'}
          aria-pressed={copy.pressed}
          aria-label={speechLabel}
          title={speechState === 'unavailable' ? speechLabel : undefined}
          onClick={onToggleSpeak}
          className={`flex items-center justify-center disabled:opacity-40 ${
            copy.ring ? 'is-speaking-ring' : ''
          }`}
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: speaking ? 'var(--heart)' : 'var(--teal-700)',
            color: speaking ? 'var(--ink)' : 'var(--white)',
            fontSize: '1.6rem',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <span aria-hidden="true">{copy.icon}</span>
        </button>
      )}

      {(onReplay || onToggleLang) && (
        <div className="flex flex-col items-center gap-1">
          {onReplay && (
            <IconButton size={44} label={ar ? 'إعادة القراءة من البداية' : 'Replay from the start'} onClick={onReplay}>
              <span className="text-base" aria-hidden="true">↻</span>
            </IconButton>
          )}
          {onToggleLang && (
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={ar ? 'القراءة بالإنجليزية' : 'Read in Arabic'}
              className="rounded-full px-3 py-1 text-xs font-extrabold"
              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink)', border: '1px solid var(--line)', minHeight: '32px' }}
            >
              {ar ? 'EN' : 'عربي'}
            </button>
          )}
        </div>
      )}

      <IconButton
        size={56}
        label={ar ? 'الصفحة التالية' : 'Next page'}
        disabled={nextDisabled}
        onClick={onNext}
      >
        <span className="icon-dir inline-block text-xl" aria-hidden="true">
          →
        </span>
      </IconButton>
    </div>
  );
}
