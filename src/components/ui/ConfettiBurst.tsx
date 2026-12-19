import { useEffect, useState, type CSSProperties } from 'react';

const COLORS = ['var(--shelf-500)', 'var(--sun)', 'var(--heart)', 'var(--teal)', 'var(--lav-500)', 'var(--mint-500)'];

/**
 * 24 pure-CSS confetti pieces (transform/opacity only). Unmounts itself once
 * the last piece lands, and renders nothing when reduced motion is requested.
 */
export function ConfettiBurst() {
  const [done, setDone] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (done) return;
    // Longest piece: 630ms delay + 2260ms duration, plus a small margin.
    const timer = window.setTimeout(() => setDone(true), 3000);
    return () => window.clearTimeout(timer);
  }, [done]);

  if (done) return null;

  return (
    <div aria-hidden="true" className="confetti-burst pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 24 }, (_, idx) => {
        const leftPct = (idx * 4.2 + 2) % 98;
        const delayMs = (idx % 8) * 90;
        const durMs = 1700 + (idx % 5) * 140;
        const drift = (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 14);
        const pieceStyle: CSSProperties & { '--confetti-drift': string } = {
          insetInlineStart: `${leftPct}%`,
          backgroundColor: COLORS[idx % COLORS.length],
          animationDelay: `${delayMs}ms`,
          animationDuration: `${durMs}ms`,
          '--confetti-drift': `${drift}px`,
        };
        return <i key={idx} className="confetti-piece" style={pieceStyle} />;
      })}
    </div>
  );
}
