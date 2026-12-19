import { useEffect, useState } from 'react';

interface StatCardProps {
  icon: string;
  value: number;
  label: string;
  accentVar?: string;
}

export function StatCard({ icon, value, label, accentVar = '--shelf-100' }: StatCardProps) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || value === 0) {
      setDisplay(value);
      return;
    }
    const duration = 600;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * progress));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <div
      className="flex flex-col items-center justify-center gap-1 text-center sm:flex-row sm:justify-start sm:gap-3 sm:text-start"
      style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-3)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center justify-center"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: 'var(--radius-pill)',
          backgroundColor: `var(${accentVar})`,
          fontSize: '1.25rem',
        }}
      >
        {icon}
      </span>
      <div>
        <div
          style={{
            fontSize: 'var(--fs-lg)',
            fontWeight: 800,
            color: 'var(--ink)',
            lineHeight: 1.1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {display}
        </div>
        <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
          {label}
        </div>
      </div>
    </div>
  );
}
