import { BobbyMascot, Button } from '../../../components/ui';
import type { Book, Lang, ReadingProgress } from '../../../types/models';

interface LibraryHeroProps {
  lang: Lang;
  childName: string;
  resumeBook: Book | null;
  resumeProgress?: ReadingProgress;
  onCtaClick: () => void;
}

export function LibraryHero({
  lang,
  childName,
  resumeBook,
  resumeProgress,
  onCtaClick,
}: LibraryHeroProps) {
  const ar = lang === 'ar';
  const totalPages = resumeBook
    ? (ar ? resumeBook.contentAr : resumeBook.contentEn).length || resumeBook.pagesCount || 1
    : 1;
  const resumePercent =
    resumeBook && resumeProgress
      ? Math.min(95, Math.round(((resumeProgress.currentPageIndex + 1) / totalPages) * 100))
      : 0;

  return (
    <section
      className="library-hero relative overflow-hidden"
      style={{
        minHeight: '200px',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--line)',
        boxShadow: 'var(--shadow-md)',
        padding: 'var(--space-5)',
      }}
    >
      {/* Decorative sky SVG: smiling sun + drifting clouds */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 800 260"
        preserveAspectRatio="xMidYMid slice"
      >
        <g className="ambient-drift-a" opacity="0.8">
          <path
            d="M240 60 Q255 38 282 46 Q302 26 328 46 Q348 48 348 64 Q348 80 328 80 L255 80 Q235 80 240 60 Z"
            fill="var(--white)"
          />
        </g>
        <g className="ambient-drift-b" opacity="0.7">
          <path
            d="M470 110 Q482 94 502 100 Q518 85 538 100 Q552 102 552 114 Q552 126 538 126 L482 126 Q466 126 470 110 Z"
            fill="var(--white)"
          />
        </g>
        <g transform="translate(700, 62)">
          <g className="hero-sun-rays">
            {Array.from({ length: 8 }, (_, idx) => (
              <line
                key={idx}
                x1="0"
                y1="-42"
                x2="0"
                y2="-54"
                stroke="var(--sun)"
                strokeWidth="5"
                strokeLinecap="round"
                transform={`rotate(${idx * 45})`}
              />
            ))}
          </g>
          <circle cx="0" cy="0" r="32" fill="var(--sun)" />
          <circle cx="-10" cy="-5" r="3" fill="var(--owl-dark)" />
          <circle cx="10" cy="-5" r="3" fill="var(--owl-dark)" />
          <path
            d="M-10 8 Q0 16 10 8"
            stroke="var(--owl-dark)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-start">
        <div className="shrink-0">
          <BobbyMascot mood="happy" size={112} className="sm:h-[136px] sm:w-[136px]" />
        </div>

        <div className="flex-1">
          <h1
            tabIndex={-1}
            style={{
              fontSize: 'var(--fs-xl)',
              fontWeight: 800,
              color: 'var(--ink)',
              lineHeight: 1.2,
            }}
          >
            {ar ? `أهلاً يا ${childName}! 🦉` : `Hi ${childName}! 🦉`}
          </h1>
          <p
            style={{
              marginBlockStart: 'var(--space-2)',
              fontSize: 'var(--fs-md)',
              color: 'var(--ink-muted)',
              fontWeight: 600,
            }}
          >
            {ar ? 'جاهز لقصة جديدة النهاردة؟' : 'Ready for a new story today?'}
          </p>

          <div
            className="flex flex-col items-center gap-2 sm:flex-row sm:items-center"
            style={{ marginBlockStart: 'var(--space-4)' }}
          >
            <Button variant="primary" size="lg" onClick={onCtaClick}>
              <span>{resumeBook ? '📖' : '✨'}</span>
              <span>
                {resumeBook
                  ? ar
                    ? `كمّل: ${resumeBook.titleAr}`
                    : `Continue: ${resumeBook.titleEn}`
                  : ar
                    ? 'اكتشف كتاب جديد'
                    : 'Explore a New Book'}
              </span>
            </Button>

            {resumeBook && resumePercent > 0 && (
              <span
                style={{
                  fontSize: 'var(--fs-xs)',
                  fontWeight: 800,
                  color: 'var(--shelf-700)',
                  backgroundColor: 'var(--shelf-100)',
                  padding: 'var(--space-1) var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                }}
              >
                {resumePercent}%
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
