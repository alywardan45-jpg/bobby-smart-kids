interface StarCounterProps {
  points: number;
  level?: number;
  label?: string;
}

export function StarCounter({ points, level, label }: StarCounterProps) {
  return (
    <span
      id="bobby-star-counter"
      aria-label={label ?? `${points} stars`}
      className="inline-flex shrink-0 items-center gap-1.5 font-extrabold"
      style={{
        minHeight: '36px',
        paddingInline: 'var(--space-3)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'var(--surface-2)',
        border: '1px solid var(--line)',
        color: 'var(--ink)',
        fontSize: 'var(--fs-xs)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <span aria-hidden="true" style={{ fontSize: '1rem', lineHeight: 1 }}>
        ⭐
      </span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{points}</span>
      {level !== undefined && (
        <span
          className="hidden sm:inline"
          style={{ color: 'var(--ink-muted)', fontWeight: 700 }}
        >
          · L{level}
        </span>
      )}
    </span>
  );
}
