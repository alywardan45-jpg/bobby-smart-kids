'use client';

import { useEffect, useRef, useState } from 'react';
import Mascot from './Mascot';
import { useLang } from '../lib/i18n';

type Burst = { id: number; x: number; y: number; parts: Array<{ dx: number; dy: number; emoji: string; delay: number }> };
const EMOJIS = ['⭐', '✨', '🌟', '💛', '🧡', '💜'];

/**
 * Bobby follows the pointer with soft spring physics (lerp), blinks, bobs,
 * and bursts star particles on click — the "alive mascot" layer.
 * Respects prefers-reduced-motion. Hidden on touch-only small screens? (kept, but idle-sway only)
 */
export default function BobbyCompanion() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -200, y: -200 });
  const target = useRef({ x: -200, y: -200 });
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const raf = useRef<number>(0);
  const burstId = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pos.current = { x: window.innerWidth - 160, y: window.innerHeight * 0.55 };
    target.current = { ...pos.current };
    const el = ref.current;

    const onMove = (e: PointerEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e: PointerEvent) => {
      const id = ++burstId.current;
      const parts = Array.from({ length: 10 }, (_, i) => ({
        dx: (Math.random() * 2 - 1) * (60 + Math.random() * 70),
        dy: -(40 + Math.random() * 90),
        emoji: EMOJIS[i % EMOJIS.length],
        delay: Math.random() * 120,
      }));
      setBursts((b) => [...b.slice(-4), { id, x: e.clientX, y: e.clientY, parts }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100);
      setHint(ar ? 'أحسنت! ⭐' : 'Great! ⭐');
      setTimeout(() => setHint(null), 1400);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onClick, { passive: true });

    const tick = () => {
      const k = reduced ? 1 : 0.08;
      pos.current.x += (target.current.x - pos.current.x) * k;
      pos.current.y += (target.current.y - pos.current.y) * k;
      if (el) {
        const s = window.innerWidth < 640 ? 22 : 34;
        el.style.transform = `translate3d(${pos.current.x - s}px, ${pos.current.y - s - 26}px, 0)`;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onClick);
      cancelAnimationFrame(raf.current);
    };
  }, [ar]);

  return (
    <>
      <div ref={ref} className="pointer-events-none fixed left-0 top-0 z-50 will-change-transform" aria-hidden>
        <div className="bobby-bob relative">
          <span className="hidden sm:block"><Mascot size={68} /></span><span className="sm:hidden"><Mascot size={44} /></span>
          <span className="absolute -right-1 top-0 text-lg">✨</span>
        </div>
        {hint && (
          <div className="bobby-pop absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-grape px-3 py-1 text-sm font-bold text-white shadow">
            {hint}
          </div>
        )}
      </div>
      {bursts.map((b) => (
        <div key={b.id} className="pointer-events-none fixed left-0 top-0 z-50" style={{ transform: `translate3d(${b.x}px, ${b.y}px, 0)` }} aria-hidden>
          {b.parts.map((p, i) => (
            <span
              key={i}
              className="burst-particle absolute text-xl"
              style={{ ['--dx' as any]: `${p.dx}px`, ['--dy' as any]: `${p.dy}px`, animationDelay: `${p.delay}ms` }}
            >
              {p.emoji}
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
