import { useAppStore } from '../../store/useAppStore';

export type BobbyMood = 'happy' | 'reading' | 'celebrating' | 'sad' | 'sleepy' | 'encouraging' | 'thinking' | 'sad-gentle';

interface BobbyMascotProps {
  mood?: BobbyMood;
  size?: number;
  className?: string;
}

const MOOD_LABELS: Record<BobbyMood, { ar: string; en: string }> = {
  happy: { ar: 'بوبي البومة سعيدة وتبتسم', en: 'Bobby the owl is happy and smiling' },
  reading: { ar: 'بوبي البومة تقرأ كتاباً', en: 'Bobby the owl is reading a book' },
  celebrating: { ar: 'بوبي البومة تحتفل بنجاحك', en: 'Bobby the owl is celebrating your achievement' },
  sad: { ar: 'بوبي البومة حزينة قليلاً', en: 'Bobby the owl looks a little sad' },
  sleepy: { ar: 'بوبي البومة نائمة بهدوء', en: 'Bobby the owl is sleepy and peaceful' },
  encouraging: { ar: 'بوبي البومة تشجعك بحب', en: 'Bobby the owl is cheering you on' },
  thinking: { ar: 'بوبي البومة تفكر معك', en: 'Bobby the owl is thinking with you' },
  'sad-gentle': { ar: 'بوبي البومة تواسيك بلطف', en: 'Bobby the owl comforts you gently' },
};

export function BobbyMascot({ mood = 'happy', size = 120, className = '' }: BobbyMascotProps) {
  const lang = useAppStore((s) => s.lang);
  const label = MOOD_LABELS[mood][lang === 'ar' ? 'ar' : 'en'];

  const leftWingTransform =
    mood === 'celebrating' || mood === 'encouraging'
      ? 'rotate(-36 30 78)'
      : mood === 'happy'
        ? 'rotate(-16 30 78)'
        : 'rotate(4 30 78)';

  const rightWingTransform =
    mood === 'celebrating' || mood === 'encouraging'
      ? 'rotate(36 90 78)'
      : mood === 'happy'
        ? 'rotate(8 90 78)'
        : 'rotate(-4 90 78)';

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`bobby-mascot ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id="bobbyBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--owl)" />
          <stop offset="100%" stopColor="var(--owl-dark)" />
        </linearGradient>
      </defs>

      <g className={mood === 'celebrating' ? 'bobby-mascot-bounce' : 'bobby-mascot-breathe'}>
        {/* Ear tufts */}
        <path d="M36 28 L28 10 L46 22 Z" fill="var(--owl-dark)" />
        <path d="M84 28 L92 10 L74 22 Z" fill="var(--owl-dark)" />

        {/* Wings */}
        <ellipse
          cx="26"
          cy="76"
          rx="12"
          ry="22"
          fill="var(--owl-dark)"
          transform={leftWingTransform}
        />
        <ellipse
          cx="94"
          cy="76"
          rx="12"
          ry="22"
          fill="var(--owl-dark)"
          transform={rightWingTransform}
        />

        {/* Body */}
        <ellipse cx="60" cy="68" rx="34" ry="38" fill="url(#bobbyBodyGrad)" />

        {/* Creamy belly */}
        <ellipse cx="60" cy="80" rx="22" ry="22" fill="var(--surface-2)" />

        {/* Feet */}
        <ellipse cx="48" cy="105" rx="7" ry="4" fill="var(--peach-500)" />
        <ellipse cx="72" cy="105" rx="7" ry="4" fill="var(--peach-500)" />

        {/* Glasses & Eyes */}
        <g className={mood === 'sleepy' ? '' : 'bobby-mascot-blink'}>
          <circle cx="46" cy="52" r="14" fill="var(--surface)" stroke="var(--owl-dark)" strokeWidth="5" />
          <circle cx="74" cy="52" r="14" fill="var(--surface)" stroke="var(--owl-dark)" strokeWidth="5" />
          <line x1="58" y1="52" x2="62" y2="52" stroke="var(--owl-dark)" strokeWidth="4" />

          {mood === 'sleepy' ? (
            <>
              <path d="M39 53 Q46 58 53 53" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M67 53 Q74 58 81 53" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="46" cy="52" r="9" fill="var(--sun)" />
              <circle cx="74" cy="52" r="9" fill="var(--sun)" />
              <circle cx="46" cy={mood === 'sad' || mood === 'sad-gentle' ? 54 : mood === 'thinking' ? 49 : 52} r="4.5" fill="var(--ink)" />
              <circle cx="74" cy={mood === 'sad' || mood === 'sad-gentle' ? 54 : mood === 'thinking' ? 49 : 52} r="4.5" fill="var(--ink)" />
              <circle cx="48" cy="49" r="2" fill="var(--white)" />
              <circle cx="76" cy="49" r="2" fill="var(--white)" />
            </>
          )}
        </g>

        {/* Sad tear */}
        {(mood === 'sad' || mood === 'sad-gentle') && (
          <path d="M84 62 Q88 68 84 72 Q80 68 84 62 Z" fill="var(--lav-300)" />
        )}

        {/* Beak */}
        <path d="M55 62 L65 62 L60 70 Z" fill="var(--peach-500)" />

        {/* Mood accessories */}
        {mood === 'reading' && (
          <g transform="translate(36, 82)">
            <path d="M2 14 L24 18 L24 4 L2 0 Z" fill="var(--shelf-100)" stroke="var(--shelf-700)" strokeWidth="2" />
            <path d="M46 14 L24 18 L24 4 L46 0 Z" fill="var(--surface)" stroke="var(--shelf-700)" strokeWidth="2" />
            <circle cx="24" cy="-6" r="2.5" fill="var(--sun)" />
            <circle cx="14" cy="-10" r="1.8" fill="var(--sun)" />
            <circle cx="34" cy="-9" r="2" fill="var(--sun)" />
          </g>
        )}

        {mood === 'thinking' && (
          <g>
            <circle cx="96" cy="26" r="9" fill="var(--surface)" stroke="var(--owl-dark)" strokeWidth="2" />
            <circle cx="88" cy="38" r="4" fill="var(--surface)" stroke="var(--owl-dark)" strokeWidth="2" />
            <text x="96" y="31" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--owl-dark)">?</text>
          </g>
        )}

        {mood === 'encouraging' && (
          <g fill="var(--heart)">
            <path d="M18 30 c-4-6-14-2-12 5 c1 5 7 8 12 12 c5-4 11-7 12-12 c2-7-8-11-12-5Z" />
            <path d="M102 34 c-3-5-11-2-10 4 c1 4 6 6 10 10 c4-4 9-6 10-10 c1-6-7-9-10-4Z" />
          </g>
        )}

        {mood === 'celebrating' && (
          <g>
            <circle cx="20" cy="24" r="4" fill="var(--sun)" />
            <circle cx="100" cy="22" r="4" fill="var(--heart)" />
            <circle cx="60" cy="10" r="3.5" fill="var(--teal)" />
          </g>
        )}
      </g>
    </svg>
  );
}
