export default function Mascot({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Bobby the owl">
      <ellipse cx="100" cy="108" rx="72" ry="78" fill="#7C3AED" />
      <ellipse cx="100" cy="118" rx="48" ry="56" fill="#FFF7ED" />
      <path d="M38 58 L62 30 L78 62 Z" fill="#7C3AED" />
      <path d="M162 58 L138 30 L122 62 Z" fill="#7C3AED" />
      <circle cx="76" cy="92" r="24" fill="#fff" />
      <circle cx="124" cy="92" r="24" fill="#fff" />
      <circle cx="78" cy="94" r="11" fill="#1F2430" />
      <circle cx="122" cy="94" r="11" fill="#1F2430" />
      <circle cx="82" cy="90" r="4" fill="#fff" />
      <circle cx="126" cy="90" r="4" fill="#fff" />
      <path d="M88 118 L112 118 L100 134 Z" fill="#FF8A00" />
      <ellipse cx="84" cy="168" rx="14" ry="7" fill="#FF8A00" />
      <ellipse cx="116" cy="168" rx="14" ry="7" fill="#FF8A00" />
      <path d="M100 150 q-18 12 -6 22 M100 150 q18 12 6 22" stroke="#FF8A00" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
