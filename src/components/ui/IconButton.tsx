import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  size?: number;
  glass?: boolean;
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  size = 48,
  glass = false,
  className = '',
  style,
  type = 'button',
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active ? true : undefined}
      className={`inline-flex shrink-0 items-center justify-center font-bold disabled:opacity-45 ${
        glass ? 'bobby-glass' : ''
      } ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: 'var(--tap-min)',
        minHeight: 'var(--tap-min)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: glass
          ? undefined
          : active
            ? 'var(--shelf-100)'
            : 'var(--surface)',
        border: active ? '2px solid var(--shelf-500)' : '1px solid var(--line)',
        color: active ? 'var(--shelf-700)' : 'var(--ink)',
        boxShadow: 'var(--shadow-sm)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
