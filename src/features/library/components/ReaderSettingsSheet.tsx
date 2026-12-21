import { BottomSheet } from '../../../components/ui';
import type { ReaderMode } from '../../../store/useAppStore';
import type { Lang } from '../../../types/models';

interface ReaderSettingsSheetProps {
  open: boolean;
  lang: Lang;
  readerMode: ReaderMode;
  fontScale: number;
  speechRate: 0.7 | 1 | 1.3;
  soundMuted: boolean;
  autoRead: boolean;
  wordMode: boolean;
  onClose: () => void;
  onChangeMode: (mode: ReaderMode) => void;
  onChangeFontScale: (scale: number) => void;
  onChangeRate: (rate: 0.7 | 1 | 1.3) => void;
  onToggleMute: () => void;
  onToggleAutoRead: () => void;
  onToggleWordMode: () => void;
}

const MODES: { id: ReaderMode; icon: string; labelAr: string; labelEn: string; bg: string; fg: string }[] = [
  { id: 'light', icon: '☀️', labelAr: 'فاتح', labelEn: 'Light', bg: 'var(--white)', fg: 'var(--ink)' },
  { id: 'warm', icon: '🌅', labelAr: 'دافئ', labelEn: 'Warm', bg: 'var(--surface-2)', fg: 'var(--owl-dark)' },
  { id: 'night', icon: '🌙', labelAr: 'ليلي', labelEn: 'Night', bg: 'var(--ink)', fg: 'var(--white)' },
];

const RATES = [
  { value: 0.7 as const, icon: '🐢', labelAr: 'بطيء', labelEn: 'Slow' },
  { value: 1 as const, icon: '🚶', labelAr: 'عادي', labelEn: 'Normal' },
  { value: 1.3 as const, icon: '🐰', labelAr: 'سريع', labelEn: 'Fast' },
];

function SectionLabel({ children }: { children: string }) {
  return (
    <div
      style={{
        fontSize: 'var(--fs-xs)',
        fontWeight: 800,
        color: 'var(--ink-muted)',
        marginBlockEnd: 'var(--space-2)',
      }}
    >
      {children}
    </div>
  );
}

export function ReaderSettingsSheet({
  open,
  lang,
  readerMode,
  fontScale,
  speechRate,
  soundMuted,
  autoRead,
  wordMode,
  onClose,
  onChangeMode,
  onChangeFontScale,
  onChangeRate,
  onToggleMute,
  onToggleAutoRead,
  onToggleWordMode,
}: ReaderSettingsSheetProps) {
  const ar = lang === 'ar';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={ar ? 'إعدادات القراءة' : 'Reading Settings'}
      closeLabel={ar ? 'إغلاق الإعدادات' : 'Close settings'}
    >
      <div className="flex flex-col" style={{ gap: 'var(--space-5)' }}>
        {/* Font Scale */}
        <section>
          <SectionLabel>{ar ? 'حجم الخط' : 'Font Size'}</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: ar ? 'أ-' : 'A-', value: 0.9, size: '0.9rem' },
              { label: ar ? 'أ' : 'A', value: 1, size: '1.1rem' },
              { label: ar ? 'أ+' : 'A+', value: 1.25, size: '1.35rem' },
            ].map((item) => {
              const active = fontScale === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFontScale(item.value)}
                  style={{
                    minHeight: 'var(--tap-min)',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${active ? 'var(--shelf-500)' : 'var(--line)'}`,
                    backgroundColor: active ? 'var(--shelf-100)' : 'var(--surface-2)',
                    color: active ? 'var(--shelf-700)' : 'var(--ink)',
                    fontWeight: 800,
                    fontSize: item.size,
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Reader Theme */}
        <section>
          <SectionLabel>{ar ? 'وضع القراءة' : 'Reading Mode'}</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => {
              const active = readerMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeMode(m.id)}
                  className="flex flex-col items-center justify-center gap-1"
                  style={{
                    minHeight: '60px',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${active ? 'var(--shelf-500)' : 'var(--line)'}`,
                    backgroundColor: m.bg,
                    color: m.fg,
                    fontWeight: 800,
                    fontSize: 'var(--fs-xs)',
                  }}
                >
                  <span aria-hidden="true">{m.icon}</span>
                  <span>{ar ? m.labelAr : m.labelEn}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Speech Speed */}
        <section>
          <SectionLabel>{ar ? 'سرعة القراءة الصوتية' : 'Read-Aloud Speed'}</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {RATES.map((sp) => {
              const active = speechRate === sp.value;
              return (
                <button
                  key={sp.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeRate(sp.value)}
                  className="flex flex-col items-center justify-center gap-0.5"
                  style={{
                    minHeight: 'var(--tap-min)',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${active ? 'var(--teal-700)' : 'var(--line)'}`,
                    backgroundColor: active ? 'var(--mint-50)' : 'var(--surface-2)',
                    color: 'var(--ink)',
                    fontWeight: 800,
                    fontSize: 'var(--fs-xs)',
                  }}
                >
                  <span aria-hidden="true">{sp.icon}</span>
                  <span>{ar ? sp.labelAr : sp.labelEn}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Voice: one natural ElevenLabs voice for Arabic and English */}
        <section>
          <SectionLabel>{ar ? 'صوت القراءة' : 'Read-Aloud Voice'}</SectionLabel>
          <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {ar
              ? 'يقرأ بوبي بصوت بشري طبيعي واحد بالعربية والإنجليزية (ElevenLabs). بدّل اللغة من زر EN / عربي في شاشة القراءة.'
              : 'Bobby reads with one natural human voice in Arabic and English (ElevenLabs). Switch language with the EN / عربي button in the reader.'}
          </p>
        </section>

        {/* Auto read */}
        <button
          type="button"
          aria-pressed={autoRead}
          onClick={onToggleAutoRead}
          className="flex w-full items-center justify-between"
          style={{
            minHeight: 'var(--tap-min)',
            paddingInline: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
            border: `1px solid ${autoRead ? 'var(--teal-700)' : 'var(--line)'}`,
            backgroundColor: autoRead ? 'var(--mint-50)' : 'var(--surface-2)',
            color: 'var(--ink)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
          }}
        >
          <span>{ar ? 'اقرأ الصفحة الجديدة تلقائياً' : 'Auto-read new pages'}</span>
          <span aria-hidden="true">{autoRead ? '🔊' : '🔇'}</span>
        </button>

        {/* Keyboard word mode */}
        <button
          type="button"
          aria-pressed={wordMode}
          onClick={onToggleWordMode}
          className="flex w-full items-center justify-between"
          style={{
            minHeight: 'var(--tap-min)',
            paddingInline: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
            border: `1px solid ${wordMode ? 'var(--teal-700)' : 'var(--line)'}`,
            backgroundColor: wordMode ? 'var(--mint-50)' : 'var(--surface-2)',
            color: 'var(--ink)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
          }}
        >
          <span>{ar ? 'وضع الكلمات (كيبورد)' : 'Word mode (keyboard)'}</span>
          <span aria-hidden="true">{wordMode ? '⌨️' : '💤'}</span>
        </button>

        {/* Sound Effects Mute */}
        <button
          type="button"
          aria-pressed={soundMuted}
          onClick={onToggleMute}
          className="flex w-full items-center justify-between"
          style={{
            minHeight: 'var(--tap-min)',
            paddingInline: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--line)',
            backgroundColor: 'var(--surface-2)',
            color: 'var(--ink)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
          }}
        >
          <span>{ar ? 'أصوات تقليب الصفحات' : 'Page Turn Sounds'}</span>
          <span aria-hidden="true">{soundMuted ? '🔇' : '🔊'}</span>
        </button>
      </div>
    </BottomSheet>
  );
}
