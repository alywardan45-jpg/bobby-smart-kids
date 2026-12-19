import type { AppRoute } from '../../store/useAppStore';
import type { Lang } from '../../types/models';
import { playClickSound } from '../../utils/sound';
import type { NavItem } from './TopBar';

interface BottomNavProps {
  route: AppRoute;
  lang: Lang;
  items: NavItem[];
  onNavigate: (route: AppRoute) => void;
}

export function BottomNav({ route, lang, items, onNavigate }: BottomNavProps) {
  const ar = lang === 'ar';

  return (
    <nav
      aria-label={ar ? 'التنقل السفلي' : 'Bottom navigation'}
      className="bobby-glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-around lg:hidden"
      style={{
        minHeight: '68px',
        // Opaque surface (not the translucent glass) so theme contrast is exact
        // for auditors and low-vision users; the blur added nothing here.
        backgroundColor: 'var(--surface)',
        paddingBlockStart: 'var(--space-1)',
        paddingBlockEnd: 'calc(var(--space-1) + env(safe-area-inset-bottom))',
        paddingInline: 'var(--space-2)',
        borderStartStartRadius: '24px',
        borderStartEndRadius: '24px',
      }}
    >
      {items.map((item) => {
        const active = route === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              playClickSound();
              onNavigate(item.id);
            }}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 font-extrabold"
            style={{
              minWidth: '64px',
              minHeight: 'var(--tap-min)',
              color: active ? 'var(--nav-active-ink)' : 'var(--ink-muted)',
              fontSize: 'var(--fs-xs)',
            }}
          >
            <span
              aria-hidden="true"
              className="flex items-center justify-center"
              style={{
                width: '52px',
                height: '36px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: active ? 'var(--shelf-100)' : 'transparent',
                fontSize: '1.75rem',
                lineHeight: 1,
                transform: active ? 'scale(1.1)' : 'scale(1)',
                transition: `transform var(--dur-base) var(--ease-bounce), background-color var(--dur-base) var(--ease-out)`,
              }}
            >
              {item.icon}
            </span>
            <span className="truncate">{ar ? item.labelAr : item.labelEn}</span>
          </button>
        );
      })}
    </nav>
  );
}
