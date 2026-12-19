import { useEffect } from 'react';

interface ToastProps {
  message: string;
  open: boolean;
  /** Called after `duration` ms and when the user dismisses. Omit to keep it until `open` changes. */
  onClose?: () => void;
  /** Auto-dismiss delay in ms. 0 disables the timer. */
  duration?: number;
  /** Extra bottom offset, e.g. above a bottom nav. Defaults to the bottom-nav height. */
  bottomOffset?: string;
  /** Optional action button (e.g. "Update"). */
  action?: { label: string; onClick: () => void };
}

/**
 * Non-blocking status toast. Sits above the bottom navigation and announces
 * politely to screen readers. Auto-dismisses when `onClose` is provided.
 */
export function Toast({ message, open, onClose, duration = 3000, bottomOffset, action }: ToastProps) {
  useEffect(() => {
    if (!open || !onClose || duration <= 0) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [open, onClose, duration]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="bobby-glass animate-fade-up fixed inset-x-0 z-50 mx-auto flex w-fit max-w-[calc(100vw-32px)] items-center gap-2 font-bold"
      style={{
        bottom:
          bottomOffset ?? 'calc(68px + env(safe-area-inset-bottom) + var(--space-4))',
        paddingBlock: 'var(--space-3)',
        paddingInline: 'var(--space-4)',
        borderRadius: 'var(--radius-pill)',
        color: 'var(--ink)',
        fontSize: 'var(--fs-sm)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <span aria-hidden="true">💬</span>
      <span>{message}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          style={{
            minHeight: '36px',
            marginInlineStart: 'var(--space-2)',
            paddingInline: 'var(--space-3)',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--shelf-700)',
            color: 'var(--white)',
            fontWeight: 800,
            fontSize: 'var(--fs-xs)',
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
