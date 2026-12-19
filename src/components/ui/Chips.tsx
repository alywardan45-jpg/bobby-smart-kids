import type { AgeGroup } from '../../types/models';

interface AgeShelfChipProps {
  age: AgeGroup | 'all';
  label: string;
  active: boolean;
  onClick: () => void;
}

function MiniShelfIcon({ active }: { active: boolean }) {
  const stroke = active ? 'var(--white)' : 'var(--shelf-700)';
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="4" height="14" rx="1" stroke={stroke} strokeWidth="2" />
      <rect x="10" y="6" width="4" height="12" rx="1" stroke={stroke} strokeWidth="2" />
      <rect x="16" y="4" width="4" height="14" rx="1" stroke={stroke} strokeWidth="2" />
      <line x1="2" y1="20" x2="22" y2="20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AgeShelfChip({ age, label, active, onClick }: AgeShelfChipProps) {
  return (
    <button
      type="button"
      data-age={age === 'all' ? undefined : age}
      aria-pressed={active}
      onClick={onClick}
      className="inline-flex shrink-0 items-center justify-center gap-2 font-extrabold"
      style={{
        minHeight: '56px',
        paddingInline: 'var(--space-4)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: active ? 'var(--shelf-700)' : 'var(--shelf-50)',
        color: active ? 'var(--white)' : 'var(--shelf-700)',
        border: `2px solid ${active ? 'var(--shelf-700)' : 'var(--shelf-300)'}`,
        boxShadow: active ? 'var(--shadow-shelf)' : 'var(--shadow-sm)',
        fontSize: 'var(--fs-sm)',
        transitionTimingFunction: 'var(--ease-bounce)',
      }}
    >
      <MiniShelfIcon active={active} />
      <span>{label}</span>
    </button>
  );
}

interface CategoryChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function CategoryChip({ label, active, onClick }: CategoryChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="shrink-0 font-bold"
      style={{
        minHeight: '44px',
        paddingInline: 'var(--space-3)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: active ? 'var(--shelf-700)' : 'var(--shelf-50)',
        color: active ? 'var(--white)' : 'var(--shelf-700)',
        border: `1px solid ${active ? 'var(--shelf-700)' : 'var(--shelf-300)'}`,
        fontSize: 'var(--fs-xs)',
        scrollSnapAlign: 'start',
      }}
    >
      {label}
    </button>
  );
}
