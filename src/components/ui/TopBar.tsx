import type { AppRoute } from '../../store/useAppStore';
import type { ChildProfile, Lang } from '../../types/models';
import { playClickSound } from '../../utils/sound';
import { ChildSwitcher } from './ChildSwitcher';
import { StarCounter } from './StarCounter';

export interface NavItem {
  id: AppRoute;
  icon: string;
  labelAr: string;
  labelEn: string;
}

interface TopBarProps {
  route: AppRoute;
  lang: Lang;
  activeChild: ChildProfile | null;
  soundOn: boolean;
  navItems: NavItem[];
  onNavigate: (route: AppRoute) => void;
  onToggleLang: (lang: Lang) => void;
  onToggleSound: () => void;
}

export function TopBar({
  route,
  lang,
  activeChild,
  soundOn,
  navItems,
  onNavigate,
  onToggleLang,
  onToggleSound,
}: TopBarProps) {
  const ar = lang === 'ar';

  return (
    <header
      className="bobby-glass sticky top-0 z-30"
      style={{
        borderEndStartRadius: '24px',
        borderEndEndRadius: '24px',
      }}
    >
      <div
        className="mx-auto flex items-center justify-between gap-3"
        style={{
          maxWidth: '1200px',
          minHeight: '56px',
          paddingInline: 'var(--space-4)',
        }}
      >
        {/* Brand */}
        <button
          type="button"
          aria-label={ar ? 'بوبي — الصفحة الرئيسية' : 'Bobby - Home'}
          onClick={() => {
            playClickSound();
            onNavigate('dashboard');
          }}
          className="flex shrink-0 items-center gap-2 font-black"
          style={{
            minHeight: 'var(--tap-min)',
            minWidth: 'var(--tap-min)',
            fontSize: 'var(--fs-md)',
            color: 'var(--ink)',
          }}
        >
          <img
            src="./assets/icons/bobby-owl.svg"
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 lg:h-10 lg:w-10"
            style={{ borderRadius: 'var(--radius-sm)' }}
          />
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span>Bobby Smart Kids</span>
            <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 700, color: 'var(--ink-muted)' }}>
              {ar ? 'مكتبة الأطفال الذكية 📚' : "The smart kids' library 📚"}
            </span>
          </span>
        </button>

        {/* Desktop navigation (>= 1024px) */}
        <nav
          aria-label={ar ? 'التنقل الرئيسي' : 'Main navigation'}
          className="hidden items-center gap-1 lg:flex"
          style={{ minHeight: '72px' }}
        >
          {navItems.map((item) => {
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
                className="relative inline-flex items-center gap-1.5 font-extrabold"
                style={{
                  minHeight: 'var(--tap-min)',
                  paddingInline: 'var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: active ? 'var(--shelf-100)' : 'transparent',
                  color: active ? 'var(--shelf-700)' : 'var(--ink-muted)',
                  fontSize: 'var(--fs-xs)',
                }}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{ar ? item.labelAr : item.labelEn}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      insetBlockEnd: '4px',
                      insetInline: 'var(--space-3)',
                      height: '3px',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: 'var(--shelf-700)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-2">
          {activeChild && (
            <StarCounter
              points={activeChild.points}
              level={activeChild.level}
              label={ar ? `${activeChild.points} نجمة` : `${activeChild.points} stars`}
            />
          )}

          {/* Segmented AR | EN language switcher */}
          <div
            role="group"
            aria-label={ar ? 'اختيار اللغة' : 'Language switcher'}
            className="hidden items-center sm:inline-flex"
            style={{
              padding: '3px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--line)',
            }}
          >
            {(['ar', 'en'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleLang(code)}
                  className="font-extrabold"
                  style={{
                    minHeight: 'var(--tap-min)',
                    minWidth: '44px',
                    paddingInline: 'var(--space-2)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: 'var(--fs-xs)',
                    backgroundColor: active ? 'var(--shelf-700)' : 'transparent',
                    color: active ? 'var(--white)' : 'var(--ink-muted)',
                  }}
                >
                  {code === 'ar' ? 'AR' : 'EN'}
                </button>
              );
            })}
          </div>

          {/* Sound mute toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={ar ? (soundOn ? 'كتم الصوت' : 'تشغيل الصوت') : soundOn ? 'Mute sound' : 'Unmute sound'}
            aria-pressed={!soundOn}
            className="inline-flex items-center justify-center"
            style={{
              width: 'var(--tap-min)',
              height: 'var(--tap-min)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--line)',
              fontSize: '0.95rem',
            }}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>

          {/* Active child avatar + quick switcher */}
          {activeChild && <ChildSwitcher />}
        </div>
      </div>
    </header>
  );
}
