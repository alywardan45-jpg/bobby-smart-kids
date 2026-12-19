import type { CSSProperties } from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  height?: number;
  className?: string;
}

export function ProgressBar({ value, label, height = 8, className = '' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const fillStyle: CSSProperties & { '--progress': string } = {
    '--progress': `${clamped}%`,
    width: 'var(--progress)',
    height: '100%',
    borderRadius: 'var(--radius-pill)',
    backgroundColor: 'var(--shelf-700)',
    transition: 'width var(--dur-slow) var(--ease-out)',
  };

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`w-full overflow-hidden ${className}`}
      style={{
        height: `${height}px`,
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'color-mix(in srgb, var(--ink) 12%, transparent)',
      }}
    >
      <div style={fillStyle} />
    </div>
  );
}
