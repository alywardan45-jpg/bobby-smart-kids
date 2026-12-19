import type { Book, Lang, ReadingProgress } from '../../types/models';
import { HeartIcon } from './HeartIcon';

interface BookCoverProps {
  book: Book;
  lang: Lang;
  progress?: ReadingProgress;
  index?: number;
  onOpen: (book: Book) => void;
  onToggleFavorite: (book: Book) => void;
}

export function BookCover({
  book,
  lang,
  progress,
  index = 0,
  onOpen,
  onToggleFavorite,
}: BookCoverProps) {
  const ar = lang === 'ar';
  const title = ar ? book.titleAr : book.titleEn;
  const totalPages = (ar ? book.contentAr : book.contentEn).length || book.pagesCount || 1;
  const isCompleted = Boolean(progress?.completed);
  const isFavorite = Boolean(progress?.favorite);
  const pageIndex = progress?.currentPageIndex ?? 0;
  const percent = isCompleted
    ? 100
    : pageIndex > 0
      ? Math.min(95, Math.round(((pageIndex + 1) / totalPages) * 100))
      : 0;

  const delayMs = Math.min(300, index * 30);

  return (
    <div
      data-age={book.ageGroup}
      className="book-cover-card group relative"
      style={{
        aspectRatio: '3 / 4',
        animationDelay: `${delayMs}ms`,
      }}
    >
      <button
        type="button"
        onClick={() => onOpen(book)}
        aria-label={`${title} — ${book.ageGroup}`}
        className="book-spine flex h-full w-full flex-col justify-between overflow-hidden text-start"
        style={{
          borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(160deg, var(--shelf-100), var(--shelf-300))',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--shelf-300)',
          padding: 0,
        }}
      >
        {/* Top Row: Age badge */}
        <div
          className="relative z-10 flex w-full items-start justify-between"
          style={{ padding: 'var(--space-2)' }}
        >
          <span
            style={{
              padding: '2px var(--space-2)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--surface)',
              color: 'var(--shelf-700)',
              fontSize: 'var(--fs-xs)',
              fontWeight: 800,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {book.ageGroup}
          </span>

          {isCompleted && (
            <span
              aria-label={ar ? 'مكتمل' : 'Completed'}
              className="inline-flex items-center gap-0.5"
              style={{
                padding: '2px var(--space-2)',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--mint-700)',
                color: 'var(--white)',
                fontSize: 'var(--fs-xs)',
                fontWeight: 800,
              }}
            >
              ✓ ⭐
            </span>
          )}
        </div>

        {/* Center Emoji + Soft Shadow */}
        <div className="relative flex flex-1 flex-col items-center justify-center px-2">
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:scale-110"
            style={{ fontSize: 'clamp(3rem, 5vw, 4.25rem)', lineHeight: 1 }}
          >
            {book.coverEmoji}
          </span>
          <span
            aria-hidden="true"
            style={{
              marginBlockStart: 'var(--space-2)',
              width: '52%',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: 'color-mix(in srgb, var(--ink) 12%, transparent)',
              filter: 'blur(3px)',
            }}
          />
        </div>

        {/* Bottom Title Scrim & Progress */}
        <div
          className="relative z-10 w-full"
          style={{
            padding: 'var(--space-3)',
            paddingBlockStart: 'var(--space-5)',
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--ink) 78%, transparent), transparent)',
          }}
        >
          <div
            className="line-clamp-2"
            style={{
              fontSize: 'var(--fs-sm)',
              fontWeight: 800,
              color: 'var(--white)',
              lineHeight: 1.35,
            }}
          >
            {title}
          </div>

          {percent > 0 && !isCompleted && (
            <div
              className="w-full overflow-hidden"
              style={{
                marginBlockStart: 'var(--space-2)',
                height: '6px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'color-mix(in srgb, var(--white) 35%, transparent)',
              }}
            >
              <div
                style={{
                  width: `${percent}%`,
                  height: '100%',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--shelf-700)',
                }}
              />
            </div>
          )}
        </div>
      </button>

      {/* Favorite Heart Button (48px accessible touch target) */}
      <button
        type="button"
        aria-label={
          isFavorite
            ? ar
              ? `إزالة ${title} من المفضلة`
              : `Remove ${title} from favorites`
            : ar
              ? `إضافة ${title} للمفضلة`
              : `Add ${title} to favorites`
        }
        aria-pressed={isFavorite}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(book);
        }}
        className={`bobby-glass absolute end-2 top-2 z-20 flex items-center justify-center ${
          isFavorite ? 'animate-pop' : ''
        }`}
        style={{
          width: 'var(--tap-min)',
          height: 'var(--tap-min)',
          borderRadius: 'var(--radius-pill)',
          border: `1px solid ${isFavorite ? 'var(--heart-700)' : 'var(--line)'}`,
        }}
      >
        <HeartIcon filled={isFavorite} />
      </button>
    </div>
  );
}
