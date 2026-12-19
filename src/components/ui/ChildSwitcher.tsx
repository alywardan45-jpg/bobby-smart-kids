import { useEffect, useRef, useState } from 'react';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import type { ChildProfile } from '../../types/models';
import { ChildAvatar } from './ChildAvatar';

/** Header child avatar: opens a quick switcher (data stays separated by childId). */
export function ChildSwitcher() {
  const { activeChild, setActiveChild, setRoute, lang } = useAppStore();
  const ar = lang === 'ar';
  const [open, setOpen] = useState(false);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    void db.children.toArray().then(setChildren);
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!activeChild) return null;

  return (
    <div ref={rootRef} style={{ position: 'relative' }}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ar ? `تبديل الطفل (${activeChild.name})` : `Switch child (${activeChild.name})`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center"
        style={{
          width: 'var(--tap-min)',
          height: 'var(--tap-min)',
          borderRadius: 'var(--radius-pill)',
          backgroundColor: 'var(--shelf-100)',
          border: '2px solid var(--shelf-300)',
        }}
      >
        <ChildAvatar avatar={activeChild.avatar} size={28} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={ar ? 'اختيار الطفل' : 'Choose child'}
          className="bobby-glass"
          style={{
            position: 'absolute',
            insetInlineEnd: 0,
            top: 'calc(100% + 8px)',
            minWidth: '220px',
            zIndex: 60,
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-2)',
            backgroundColor: 'var(--surface)',
          }}
        >
          {children.map((child) => {
            const active = child.id === activeChild.id;
            return (
              <button
                key={child.id}
                type="button"
                role="menuitem"
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  setActiveChild(child);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 font-bold"
                style={{
                  minHeight: 'var(--tap-min)',
                  paddingInline: 'var(--space-2)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: active ? 'var(--shelf-100)' : 'transparent',
                  color: active ? 'var(--shelf-700)' : 'var(--ink)',
                  fontSize: 'var(--fs-sm)',
                }}
              >
                <ChildAvatar avatar={child.avatar} size={28} />
                <span className="flex-1 truncate text-start">{child.name}</span>
                <span aria-hidden="true" style={{ fontSize: 'var(--fs-xs)' }}>
                  {child.points}⭐
                </span>
              </button>
            );
          })}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setRoute('parent');
            }}
            className="flex w-full items-center gap-2 font-bold"
            style={{
              minHeight: 'var(--tap-min)',
              paddingInline: 'var(--space-2)',
              borderRadius: 'var(--radius-sm)',
              borderBlockStart: '1px solid var(--line)',
              color: 'var(--ink-muted)',
              fontSize: 'var(--fs-xs)',
            }}
          >
            <span aria-hidden="true">⚙️</span>
            <span>{ar ? 'إدارة الأطفال' : 'Manage children'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
