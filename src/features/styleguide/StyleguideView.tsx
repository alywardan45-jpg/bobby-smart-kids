import { useState } from 'react';
import { BottomSheet, Button, PageDots, Toast } from '../../components/ui';
import { useAppStore, type ReaderMode } from '../../store/useAppStore';
import type { AgeGroup } from '../../types/models';

const AGES: AgeGroup[] = ['4-6', '7-9', '10-12'];
const READER_MODES: { id: ReaderMode; labelAr: string; labelEn: string; icon: string }[] = [
  { id: 'light', labelAr: 'فاتح', labelEn: 'Light', icon: '☀️' },
  { id: 'warm', labelAr: 'دافئ', labelEn: 'Warm', icon: '🌅' },
  { id: 'night', labelAr: 'ليلي', labelEn: 'Night', icon: '🌙' },
];

export default function StyleguideView() {
  const { lang, setLang, readerMode, setReaderMode, fontScale, setFontScale, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [previewAge, setPreviewAge] = useState<AgeGroup>('4-6');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [demoPage, setDemoPage] = useState(2);

  const applyAgePreview = (age: AgeGroup) => {
    setPreviewAge(age);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.age = age;
    }
  };

  return (
    <div
      className="space-y-6"
      style={{ paddingBlock: 'var(--space-4)', color: 'var(--ink)' }}
    >
      {/* Header */}
      <section
        className="bobby-glass flex flex-wrap items-center justify-between gap-4"
        style={{ borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)' }}
      >
        <div>
          <h1
            tabIndex={-1}
            style={{ fontSize: 'var(--fs-xl)', fontWeight: 800, color: 'var(--ink)' }}
          >
            {ar ? 'دليل التصميم (Styleguide)' : 'Design Tokens Styleguide'}
          </h1>
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-muted)' }}>
            {ar
              ? 'معاينة مؤقتة للألوان، الرفوف التلاتة، أوضاع القراءة، والخطوط — بدون أي hex مباشر.'
              : 'Temporary preview of tokens, 3 shelves, reader modes, and fluid typography.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(ar ? 'en' : 'ar')}
            style={{
              minHeight: 'var(--tap-min)',
              paddingInline: 'var(--space-4)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--line)',
              color: 'var(--ink)',
              fontWeight: 700,
              fontSize: 'var(--fs-sm)',
            }}
          >
            {ar ? 'EN / LTR' : 'عربي / RTL'}
          </button>
          <button
            type="button"
            onClick={() => setRoute('dashboard')}
            style={{
              minHeight: 'var(--tap-min)',
              paddingInline: 'var(--space-4)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--teal-700)',
              color: 'var(--white)',
              fontWeight: 800,
              fontSize: 'var(--fs-sm)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span className="icon-dir inline-block">←</span>{' '}
            {ar ? 'رجوع للرئيسية' : 'Back Home'}
          </button>
        </div>
      </section>

      {/* Dynamic Age Shelf Switcher */}
      <section
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-5)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, marginBlockEnd: 'var(--space-3)' }}>
          {ar ? '1. ألوان الرفوف حسب الفئة العمرية' : '1. Shelf Palettes by Age Group'}
        </h2>
        <div className="flex flex-wrap gap-3">
          {AGES.map((age) => {
            const active = previewAge === age;
            return (
              <button
                key={age}
                type="button"
                aria-pressed={active}
                onClick={() => applyAgePreview(age)}
                style={{
                  minHeight: '56px',
                  paddingInline: 'var(--space-5)',
                  borderRadius: 'var(--radius-md)',
                  border: active ? '2px solid var(--shelf-700)' : '2px solid var(--line)',
                  backgroundColor: active ? 'var(--shelf-700)' : 'var(--shelf-50)',
                  color: active ? 'var(--white)' : 'var(--shelf-700)',
                  fontWeight: 800,
                  fontSize: 'var(--fs-sm)',
                  boxShadow: active ? 'var(--shadow-shelf)' : 'none',
                }}
              >
                {age} {ar ? 'سنين' : 'yrs'}
              </button>
            );
          })}
        </div>

        {/* Swatch Row */}
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-5"
          style={{ marginBlockStart: 'var(--space-4)' }}
        >
          {(['50', '100', '300', '500', '700'] as const).map((step) => (
            <div
              key={step}
              style={{
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--line)',
                overflow: 'hidden',
                backgroundColor: 'var(--surface)',
              }}
            >
              <div
                style={{
                  height: '56px',
                  backgroundColor: `var(--shelf-${step})`,
                }}
              />
              <div
                style={{
                  padding: 'var(--space-2)',
                  fontSize: 'var(--fs-xs)',
                  fontWeight: 700,
                  color: 'var(--ink-muted)',
                }}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>--shelf-{step}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Accent Swatches */}
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          style={{ marginBlockStart: 'var(--space-4)' }}
        >
          {[
            { name: '--sun', label: ar ? 'شمس / نجوم' : 'Sun / Stars' },
            { name: '--heart', label: ar ? 'قلب المفضلة' : 'Favorite Heart' },
            { name: '--teal', label: ar ? 'زر التشغيل' : 'Play / Audio' },
            { name: '--owl', label: ar ? 'بوبي البومة' : 'Bobby Owl' },
          ].map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-3"
              style={{
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--line)',
                backgroundColor: 'var(--surface-2)',
              }}
            >
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: `var(${item.name})`,
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-sm)',
                }}
              />
              <div style={{ fontSize: 'var(--fs-xs)' }}>
                <div style={{ fontWeight: 800, color: 'var(--ink)' }}>
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{item.name}</span>
                </div>
                <div style={{ color: 'var(--ink-muted)' }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reader Modes & Font Scale */}
      <section
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-5)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, marginBlockEnd: 'var(--space-3)' }}>
          {ar ? '2. أوضاع القراءة ومقياس الخط' : '2. Reader Modes & Font Scale'}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {READER_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={readerMode === m.id}
              onClick={() => setReaderMode(m.id)}
              style={{
                minHeight: 'var(--tap-min)',
                paddingInline: 'var(--space-4)',
                borderRadius: 'var(--radius-pill)',
                border: readerMode === m.id ? '2px solid var(--shelf-500)' : '1px solid var(--line)',
                backgroundColor: readerMode === m.id ? 'var(--shelf-100)' : 'var(--surface)',
                color: readerMode === m.id ? 'var(--shelf-700)' : 'var(--ink)',
                fontWeight: 800,
                fontSize: 'var(--fs-sm)',
              }}
            >
              {m.icon} {ar ? m.labelAr : m.labelEn}
            </button>
          ))}

          <div className="flex items-center gap-2">
            {[
              { label: ar ? 'أ-' : 'A-', value: 0.9 },
              { label: ar ? 'أ' : 'A', value: 1 },
              { label: ar ? 'أ+' : 'A+', value: 1.2 },
            ].map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={fontScale === s.value}
                onClick={() => setFontScale(s.value)}
                style={{
                  minWidth: 'var(--tap-min)',
                  minHeight: 'var(--tap-min)',
                  borderRadius: 'var(--radius-sm)',
                  border: fontScale === s.value ? '2px solid var(--shelf-700)' : '1px solid var(--line)',
                  backgroundColor: fontScale === s.value ? 'var(--shelf-700)' : 'var(--surface)',
                  color: fontScale === s.value ? 'var(--white)' : 'var(--ink)',
                  fontWeight: 800,
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Reader Preview */}
        <div
          className="book-page-spread"
          style={{
            marginBlockStart: 'var(--space-4)',
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--r-bg)',
            color: 'var(--r-ink)',
            border: '1px solid var(--line)',
          }}
        >
          <p className="reader-text">
            {ar
              ? 'في الصباح الباكر، استيقظت الغابة على صوت الأسد الشجاع، وفتحت البومة بوبي كتاباً يلمع بالنجوم.'
              : 'Early in the morning, the forest woke gently, and Bobby the owl opened a glowing storybook.'}
          </p>
        </div>
      </section>

      {/* Typography Scale & Book Spine Preview */}
      <section className="grid gap-4 md:grid-cols-2">
        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-5)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, marginBlockEnd: 'var(--space-3)' }}>
            {ar ? '3. سلم الخطوط (Fluid)' : '3. Fluid Typography Scale'}
          </h2>
          <div className="space-y-2">
            {([
              ['--fs-xl', 'var(--fs-xl)', 800, ar ? 'أهلاً يا بطل!' : 'Hello Hero!'],
              ['--fs-lg', 'var(--fs-lg)', 800, ar ? 'مكتبة بوبي الذكية' : 'Bobby Library'],
              ['--fs-md', 'var(--fs-md)', 400, ar ? 'جاهز لقصة جديدة النهاردة؟' : 'Ready for a new story?'],
              ['--fs-sm', 'var(--fs-sm)', 400, ar ? 'وصف مختصر للكتاب.' : 'Short book description.'],
              ['--fs-xs', 'var(--fs-xs)', 400, ar ? 'بادج صغير / ٤-٦ سنين' : 'Small badge / 4-6 yrs'],
            ] as const).map(([name, size, weight, sample]) => (
              <div key={name} style={{ fontSize: size, fontWeight: weight, color: weight === 400 ? 'var(--ink-muted)' : 'var(--ink)' }}>
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{name}</span> — {sample}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-5)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, marginBlockEnd: 'var(--space-3)' }}>
            {ar ? '4. كعب الكتاب والزجاج (CSS)' : '4. Book Spine & Glass Surface'}
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <div
              className="book-spine flex items-center justify-center"
              style={{
                width: '132px',
                aspectRatio: '3 / 4',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(160deg, var(--shelf-100), var(--shelf-300))',
                boxShadow: 'var(--shadow-shelf)',
                fontSize: '3rem',
              }}
            >
              🦉
            </div>
            <div
              className="bobby-glass flex-1"
              style={{
                minWidth: '160px',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--fs-sm)',
                fontWeight: 700,
                color: 'var(--shelf-700)',
              }}
            >
              .bobby-glass — {ar ? 'سطح زجاجي ناعم بـ fallback نظيف' : 'Soft glass surface with fallback'}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive primitives: Toast / BottomSheet / PageDots */}
      <section
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-5)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, marginBlockEnd: 'var(--space-3)' }}>
          {ar ? '5. مكونات تفاعلية' : '5. Interactive Primitives'}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setSheetOpen(true)}>
            {ar ? 'افتح BottomSheet' : 'Open BottomSheet'}
          </Button>
          <Button variant="secondary" onClick={() => setToastOpen(true)}>
            {ar ? 'اعرض Toast' : 'Show Toast'}
          </Button>
        </div>

        <div
          className="flex items-center justify-center gap-4"
          style={{ marginBlockStart: 'var(--space-5)' }}
        >
          <Button
            variant="ghost"
            aria-label={ar ? 'الصفحة السابقة' : 'Previous page'}
            onClick={() => setDemoPage((p) => Math.max(0, p - 1))}
            disabled={demoPage === 0}
          >
            <span className="icon-dir inline-block">←</span>
          </Button>
          <PageDots total={12} index={demoPage} label={ar ? 'صفحات الكتاب' : 'Book pages'} lang={lang} />
          <Button
            variant="ghost"
            aria-label={ar ? 'الصفحة التالية' : 'Next page'}
            onClick={() => setDemoPage((p) => Math.min(11, p + 1))}
            disabled={demoPage === 11}
          >
            <span className="icon-dir inline-block">→</span>
          </Button>
        </div>

        <BottomSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title={ar ? 'إعدادات تجريبية' : 'Demo Sheet'}
          closeLabel={ar ? 'إغلاق' : 'Close'}
          footer={
            <Button variant="primary" className="w-full" onClick={() => setSheetOpen(false)}>
              {ar ? 'حفظ والإغلاق' : 'Save & Close'}
            </Button>
          }
        >
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-muted)', lineHeight: 1.7 }}>
            {ar
              ? 'جرّب: Esc للإغلاق، Tab للتنقل داخل الـ sheet فقط، أو اسحب المقبض لتحت. الفوكس بيرجع للزر بعد الإغلاق.'
              : 'Try: Escape to close, Tab stays trapped inside, or drag the handle down. Focus returns to the trigger on close.'}
          </p>
        </BottomSheet>

        <Toast
          open={toastOpen}
          onClose={() => setToastOpen(false)}
          message={ar ? 'تم الحفظ بنجاح ✨' : 'Saved successfully ✨'}
        />
      </section>
    </div>
  );
}
