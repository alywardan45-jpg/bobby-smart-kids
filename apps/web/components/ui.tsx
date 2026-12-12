'use client';

import { ReactNode } from 'react';
import { useLang } from '../lib/i18n';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-5 shadow-[0_4px_18px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(124,58,237,0.18)] ${className}`}>{children}</div>;
}

const tones: Record<string, string> = {
  brand: 'bg-brand hover:bg-brand-dark',
  grape: 'bg-grape',
  leaf: 'bg-leaf',
  sky2: 'bg-sky2',
  berry: 'bg-berry',
  ghost: 'bg-white text-ink border-2 border-sand hover:bg-cream',
};

export function BigButton({ children, onClick, tone = 'brand', type = 'button', disabled }: { children: ReactNode; onClick?: () => void; tone?: string; type?: 'button' | 'submit'; disabled?: boolean }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`w-full rounded-2xl px-5 py-4 text-lg font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[.98] disabled:opacity-50 ${tones[tone] ?? tones.brand}`}>
      {children}
    </button>
  );
}

export function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-start">
      <span className="mb-1 block font-bold">{label}</span>
      <input {...props} className="w-full rounded-xl border-2 border-sand bg-white px-4 py-3 text-base focus:border-brand focus:outline-none" />
    </label>
  );
}

export function LoadingState() {
  const { t } = useLang();
  return <p className="py-10 text-center text-lg font-bold text-grape" role="status">{t('loading')}</p>;
}

export function EmptyState({ text }: { text?: string }) {
  const { t } = useLang();
  return <p className="py-10 text-center text-gray-500">{text ?? t('empty')}</p>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useLang();
  return (
    <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-center" role="alert">
      <p className="font-bold text-red-700">{message || t('error')}</p>
      {onRetry && <button onClick={onRetry} className="mt-2 font-bold text-grape underline">{t('back')} ↻</button>}
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-full bg-badge px-4 py-1.5 font-bold">{children}</span>;
}
