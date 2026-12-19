import type { Lang } from '../../types/models';
import { localizeDigits } from '../../utils/digits';

interface PageDotsProps {
  total: number;
  /** Zero-based current page. */
  index: number;
  /** Maximum visible dots; the window follows the current page. */
  max?: number;
  label?: string;
  lang?: Lang;
}

/**
 * Compact page indicator: up to `max` dots, the current one stretched into a
 * capsule, plus a small "3 / 5" counter. Purely informational (prev/next
 * buttons handle navigation), so it exposes a progressbar role instead of
 * tiny tap targets.
 */
export function PageDots({
  total,
  index,
  max = 5,
  label = 'صفحات الكتاب',
  lang = 'ar',
}: PageDotsProps) {
  if (total <= 0) return null;
  const current = Math.min(Math.max(0, index), total - 1);
  const visible = Math.min(max, total);
  const start = Math.min(
    Math.max(0, current - Math.floor(visible / 2)),
    Math.max(0, total - visible),
  );
  const dots = Array.from({ length: visible }, (_, i) => start + i);
  const counter = `${localizeDigits(current + 1, lang)} / ${localizeDigits(total, lang)}`;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-valuetext={counter}
      className="flex items-center justify-center"
      style={{ gap: 'var(--space-2)', minHeight: '12px' }}
    >
      {dots.map((dot) => {
        const active = dot === current;
        return (
          <span
            key={dot}
            aria-hidden="true"
            style={{
              width: active ? '28px' : '10px',
              height: '10px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: active ? 'var(--shelf-700)' : 'var(--line)',
              transition:
                'width var(--dur-base) var(--ease-bounce), background-color var(--dur-base) var(--ease-out)',
            }}
          />
        );
      })}
      <span
        aria-hidden="true"
        dir="ltr"
        style={{
          fontSize: '11px',
          lineHeight: 1,
          fontWeight: 800,
          color: 'var(--ink-muted)',
          fontVariantNumeric: 'tabular-nums',
          unicodeBidi: 'isolate',
          marginInlineStart: 'var(--space-1)',
        }}
      >
        {counter}
      </span>
    </div>
  );
}
