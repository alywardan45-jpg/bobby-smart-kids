import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--teal-700)',
    color: 'var(--white)',
    border: '2px solid transparent',
    boxShadow: 'var(--shadow-sm)',
  },
  secondary: {
    backgroundColor: 'var(--surface)',
    color: 'var(--shelf-700)',
    border: '2px solid var(--shelf-300)',
    boxShadow: 'var(--shadow-sm)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--ink)',
    border: '2px solid transparent',
  },
};

const SIZE_STYLES: Record<ButtonSize, React.CSSProperties> = {
  sm: { minHeight: 'var(--tap-min)', paddingInline: 'var(--space-3)', fontSize: 'var(--fs-xs)' },
  md: { minHeight: 'var(--tap-min)', paddingInline: 'var(--space-4)', fontSize: 'var(--fs-sm)' },
  lg: { minHeight: '52px', paddingInline: 'var(--space-5)', fontSize: 'var(--fs-md)' },
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  style,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-extrabold disabled:opacity-50 ${className}`}
      style={{
        borderRadius: 'var(--radius-pill)',
        cursor: rest.disabled ? 'not-allowed' : 'pointer',
        ...VARIANT_STYLES[variant],
        ...SIZE_STYLES[size],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
