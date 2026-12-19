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
  voices: SpeechSynthesisVoice[];
  selectedVoiceUri: string | null;
  onClose: () => void;
  onChangeMode: (mode: ReaderMode) => void;
  onChangeFontScale: (scale: number) => void;
  onChangeRate: (rate: 0.7 | 1 | 1.3) => void;
  onToggleMute: () => void;
  onToggleAutoRead: () => void;
  onToggleWordMode: () => void;
  onSelectVoice: (voiceUri: string | null) => void;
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
  voices,
  selectedVoiceUri,
  onClose,
  onChangeMode,
  onChangeFontScale,
  onChangeRate,
  onToggleMute,
  onToggleAutoRead,
  onToggleWordMode,
  onSelectVoice,
}: ReaderSettingsSheetProps) {
  const ar = lang === 'ar';
  const voiceLangPrefix = ar ? 'ar' : 'en';
  const hasLanguageVoice = voices.some((v) =>
    v.lang.toLowerCase().startsWith(voiceLangPrefix),
  );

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

        {/* Voice picker */}
        <section>
          <SectionLabel>{ar ? 'صوت القراءة' : 'Read-Aloud Voice'}</SectionLabel>
          {voices.length > 1 ? (
            <select
              aria-label={ar ? 'اختيار صوت القراءة' : 'Choose read-aloud voice'}
              value={selectedVoiceUri ?? ''}
              onChange={(event) => onSelectVoice(event.target.value || null)}
              style={{
                width: '100%',
                minHeight: 'var(--tap-min)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--line)',
                backgroundColor: 'var(--surface-2)',
                color: 'var(--ink)',
                fontWeight: 700,
                fontSize: 'var(--fs-sm)',
                paddingInline: 'var(--space-3)',
              }}
            >
              <option value="">{ar ? 'الافتراضي حسب اللغة' : 'Default for the language'}</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          ) : (
            <p
              style={{
                fontSize: 'var(--fs-xs)',
                color: 'var(--ink-muted)',
                fontWeight: 700,
              }}
            >
              {voices.length === 0
                ? ar
                  ? 'مفيش أصوات متاحة على الجهاز ده، هنستخدم الصوت الافتراضي.'
                  : 'No voices available on this device; the default voice is used.'
                : ar
                  ? 'صوت واحد متاح على الجهاز ده.'
                  : 'A single voice is available on this device.'}
            </p>
          )}
          {!hasLanguageVoice && voices.length > 0 && (
            <p
              role="status"
              style={{
                marginBlockStart: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--peach-300)',
                backgroundColor: 'var(--peach-50)',
                color: 'var(--peach-700)',
                fontSize: 'var(--fs-xs)',
                fontWeight: 700,
              }}
            >
              {ar
                ? 'مفيش صوت عربي على الجهاز ده — القراءة هتستخدم الصوت الافتراضي.'
                : 'No English voice on this device - read-aloud will use the default voice.'}
            </p>
          )}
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
