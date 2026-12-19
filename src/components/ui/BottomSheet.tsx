import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Sticky footer inside the sheet (e.g. a primary action). */
  footer?: ReactNode;
  closeLabel?: string;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible bottom sheet: focus trap, Escape to close, drag the handle down
 * to dismiss, focus restored to the trigger, and safe-area padding.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  closeLabel = 'إغلاق',
}: BottomSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const node = sheetRef.current;
    const getFocusable = () =>
      node ? Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
    const first = getFocusable()[0] ?? node;
    first?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  // Reset drag position whenever the sheet reopens
  useEffect(() => {
    if (open) setDragY(0);
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = event.clientY;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    setDragY(Math.max(0, event.clientY - dragStart.current));
  };
  const endDrag = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    setDragging(false);
    if (dragY > 96) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:items-center md:justify-center md:p-6">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0"
        style={{
          background: 'color-mix(in srgb, var(--ink) 45%, transparent)',
        }}
      />
      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative mx-auto flex w-full flex-col overflow-hidden rounded-t-[28px] md:max-w-[480px] md:rounded-[28px]"
        style={{
          maxHeight: '85dvh',
          backgroundColor: 'var(--surface)',
          boxShadow: 'var(--shadow-lg)',
          paddingBlockEnd: 'env(safe-area-inset-bottom)',
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragging ? 'none' : 'transform var(--dur-base) var(--ease-out)',
          animation: 'sheet-in var(--dur-slow) var(--ease-out)',
        }}
      >
        {/* Drag handle */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={{
            touchAction: 'none',
            display: 'flex',
            justifyContent: 'center',
            paddingBlock: 'var(--space-3)',
            cursor: 'grab',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '44px',
              height: '5px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--line)',
            }}
          />
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between gap-3"
          style={{
            paddingInline: 'var(--space-5)',
            paddingBlockEnd: 'var(--space-3)',
            borderBlockEnd: '1px solid var(--line)',
          }}
        >
          <h2
            id={titleId}
            style={{
              margin: 0,
              fontSize: 'var(--fs-lg)',
              fontWeight: 800,
              color: 'var(--ink)',
            }}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex shrink-0 items-center justify-center"
            style={{
              minWidth: 'var(--tap-min)',
              minHeight: 'var(--tap-min)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: 'var(--fs-md)',
              fontWeight: 800,
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div
          className="overflow-y-auto"
          style={{
            padding: 'var(--space-4) var(--space-5)',
            color: 'var(--ink)',
          }}
        >
          {children}
        </div>

        {footer && (
          <div
            style={{
              padding: 'var(--space-3) var(--space-5) var(--space-5)',
              borderBlockStart: '1px solid var(--line)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
