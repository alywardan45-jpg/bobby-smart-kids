# Bobby Smart Kids — مكتبة الأطفال الذكية 🦉

[![CI](https://github.com/matrix-egy/bobby-smart-kids/actions/workflows/ci.yml/badge.svg)](https://github.com/matrix-egy/bobby-smart-kids/actions/workflows/ci.yml)

<div align="center">
  <img src="./public/assets/icons/bobby-owl.svg" alt="Bobby Owl" width="128" />
  <p><strong>منصة تعليمية تفاعلية للأطفال (4-12 سنة) تعمل بشكل كامل بدون اتصال بالإنترنت</strong></p>
  <p>قصص مصورة | ألعاب تعليمية | اختبارات تفاعلية | مساعد صوتي ذكي</p>
</div>

---

## 🌟 المميزات الرئيسية

### 📚 مكتبة ضخمة
- **150 كتاب** مصور باللغتين العربية والإنجليزية
- **3 فئات عمرية**: 4-6، 7-9، 10-12 سنة
- محتوى منوع: قصص، علوم، تاريخ، رياضيات، برمجة

### 🎨 تجربة مستخدم مميزة
- **تعمل بدون إنترنت** (PWA كامل)
- **قراءة صوتية بصوت بشري طبيعي (ElevenLabs)** بالعربي والإنجليزي بنفس الصوت، مع تشغيل/إيقاف مؤقت/إعادة/تبديل لغة، ومساعد صوتي تفاعلي يسأل عن القصص ويرد بصوته — ولو نفد رصيد ElevenLabs يعمل صوت احتياطي مجاني (Microsoft Edge) تلقائيًا حتى لا يقف الصوت
- **وضع ليلي** مريح للعينين
- **تصميم responsive** على جميع الشاشات (موبايل، تابلت، ديسكتوب)
- **RTL/LTR** كامل لدعم العربية والإنجليزية

### 🏆 نظام تحفيزي
- **نجوم ومستويات** (+15 نجمة لكل كتاب مكتمل)
- **بادجات إنجاز** (أول كتاب، 5 كتب، 10 كتب، ...)
- **سلسلة يومية** لتشجيع القراءة المنتظمة
- **قائمة المفضلات** الشخصية

### 👨‍👩‍👧 لوحة تحكم الأهل
- **ملفات منفصلة للأطفال** (بيانات منفصلة لكل طفل)
- **تقارير تقدم مفصلة** (نجوم، كتب مقروءة، اختبارات)
- **تحكم في وقت الشاشة** اليومي
- **نسخ احتياطي واستعادة** (JSON/ZIP)
- **حماية ببوابة رياضية** (لمنع الأطفال من الوصول)

### 🔒 الخصوصية والأمان
- **بيانات الطفل محلية** (IndexedDB) — الاستثناء الوحيد هو الصوت: نص الصفحة/تسجيل المساعد يمر عبر خادمنا إلى ElevenLabs، والمفتاح على الخادم فقط (`server/.env`)
- **بدون تتبع أو إعلانات**
- **يعمل بدون حساب سحابي**
- **PWA installable** (يُثبّت كتطبيق على الجهاز)

---

## 🖼️ لقطات الشاشة

<div align="center">
  <img src="./docs/screenshots/390x844-ar-library.png" alt="المكتبة" width="250" />
  <img src="./docs/screenshots/390x844-ar-achievements.png" alt="الإنجازات" width="250" />
  <img src="./docs/screenshots/390x844-ar-favorites.png" alt="المفضلة" width="250" />
</div>

*المزيد من اللقطات في مجلد `docs/screenshots/`*

---

## 🚀 التشغيل

### المتطلبات
- Node.js 18+ و npm

### التطوير
```bash
npm install
npm run dev
```
افتح المتصفح على `http://localhost:5173`

### البناء
```bash
npm run build
```
الملفات المبنية في مجلد `dist/`

### المعاينة (Preview)
```bash
npm run preview
```

### الصوت (ElevenLabs) — قراءة القصص والمساعد الصوتي
الصوت يحتاج خادمًا صغيرًا يحتفظ بمفتاح ElevenLabs بعيدًا عن المتصفح:
```bash
cp server/.env.example server/.env   # ثم ضع ELEVENLABS_API_KEY و ELEVENLABS_VOICE_ID
npm run build
npm start                            # http://localhost:8787 (الموقع + الصوت معًا)
```
الدليل الكامل (استخراج المفتاح، اختيار الصوت، النشر، حدود الخطة المجانية):
[`docs/ELEVENLABS_VOICE.md`](./docs/ELEVENLABS_VOICE.md)

### الاختبارات
```bash
# Type checking + Unit/Integration tests + build (includes bundle budget) + contrast
npm run typecheck
npm test
npm run build
npm run check:contrast

# E2E (يتطلب dist مبنيًا و Chromium في /usr/bin/chromium)
node tests/e2e/reader-rtl.mjs
node tests/e2e/reader-speech.mjs
node tests/e2e/completion.mjs
node tests/e2e/offline.mjs
node tests/e2e/children.mjs
node tests/e2e/a11y.mjs
node tests/e2e/parent-gate.mjs
node tests/e2e/stories.mjs
node tests/e2e/certificate.mjs
node tests/e2e/tap-words.mjs
node tests/e2e/run-e2e.mjs        # الحزمة الكاملة (10 سكربتات + smoke)

# قياسات ولقطات (اختياري)
node scripts/lighthouse.mjs    # Lighthouse Mobile + تحديث docs/quality-report.md
node scripts/screenshots.mjs   # 100 لقطة + 70 تدقيق تخطيط
```

> هذه الأوامر تعمل على Linux مع Chromium في `/usr/bin/chromium`. التفاصيل الكاملة والنتائج في [`docs/quality-report.md`](./docs/quality-report.md).

---

## 🏗️ البنية التقنية

### Frontend
- **React 19** + TypeScript
- **Vite 6** (build tool)
- **Tailwind CSS** (utility-first CSS)
- **Dexie.js** (IndexedDB wrapper)
- **Zustand** (state management)

### PWA
- **Service Worker** (precache كامل + cache-first + تحديث بموافقة)
- **Manifest** (installable app)
- **Offline-first** architecture

### Testing
- **Vitest** (unit + integration — 16 ملفًا / 52 اختبارًا)
- **Playwright-core + Chromium** (E2E — 10 سكربتات / 170 فحصًا + smoke)
- **axe-core** (إتاحة — 10 حالات على AR/EN)
- **Lighthouse** (أداء — Mobile بـ 4× CPU throttling)

---

## 📂 هيكل المشروع

```
bobby-smart-kids/
├── public/               # Static assets
│   ├── assets/           # Icons, audio, illustrations
│   ├── content/          # Stories JSON
│   ├── manifest.webmanifest
│   └── sw.js             # Service Worker
├── src/
│   ├── app/              # Main app shell
│   ├── components/       # UI components
│   │   ├── common/       # ErrorBoundary, PwaInstallBanner
│   │   └── ui/           # Buttons, Cards, etc.
│   ├── database/         # Dexie + seed data
│   │   └── books/        # 150 books (3×50 per age group)
│   ├── engines/          # Business logic
│   │   ├── rewards.ts    # +15 stars per book
│   │   ├── learning.ts   # Progress reports
│   │   └── screen-time.ts # Daily limits
│   ├── features/         # Feature modules
│   │   ├── library/      # Book grid + reader
│   │   ├── favorites/    # Favorites view
│   │   ├── achievements/ # Stars, badges, streak
│   │   ├── parent/       # Parent dashboard
│   │   └── welcome/      # Onboarding
│   ├── store/            # Zustand state
│   ├── styles/           # CSS tokens + base styles
│   ├── types/            # TypeScript types
│   └── utils/            # Helpers (sound, narrator, digits)
├── tests/
│   ├── unit/             # Unit tests
│   ├── integration/      # Integration tests
│   └── e2e/              # E2E tests (Playwright)
├── scripts/              # Build scripts
├── docs/                 # Documentation
└── package.json
```

---

## 📊 الجودة والأداء

### Lighthouse (Mobile)
- ✅ **Performance**: 100/100
- ✅ **Accessibility**: 100/100
- ✅ **Best Practices**: 100/100
- ✅ **CLS**: 0.000 (< 0.05)
- ✅ **LCP**: 0.75s (< 2.5s)

### Bundle Size
- ✅ **Initial JS**: 161.9 KB gzip (< 200 KB — `index` 93.9 + `vendor` 68.0)

### Tests
- ✅ **Unit + Integration**: 52/52 passed (16 ملفات)
- ✅ **E2E**: 170/170 checks passed (10 سكربتات) + smoke
- ✅ **Accessibility**: 35/35 checks passed (17 حالة axe-core + 10 أهداف لمس + console)
- ✅ **Offline**: 9/9 checks passed
- ✅ **Contrast**: 19/19 required pairs (WCAG AA/AAA)
- ✅ **Screenshots**: 100 لقطة / 70 تدقيق تخطيط (5 مقاسات × لغتان × 7 شاشات)

*التقرير الكامل في [`docs/quality-report.md`](./docs/quality-report.md) · سجل القرارات في [`docs/decisions-log.md`](./docs/decisions-log.md) · القيود المعروفة في [`docs/known-issues.md`](./docs/known-issues.md) · التقرير النهائي في [`docs/FINAL-REPORT.md`](./docs/FINAL-REPORT.md)*

---

## 📖 التوثيق

- [**Architecture**](./docs/architecture.md) - المعمارية (Mermaid: النظام، التدفق، ER)
- [**Decisions Log**](./docs/decisions-log.md) - سجل القرارات (قرار — سبب — بديل مرفوض)
- [**Design Decisions**](./docs/design-decisions.md) - قرارات التصميم
- [**User Guide**](./docs/user-guide.md) - دليل المستخدم
- [**Quality Report**](./docs/quality-report.md) - الأرقام الفعلية وأوامر إعادة التوليد
- [**Known Issues**](./docs/known-issues.md) - القيود والمشاكل المعروفة
- [**Demo Checklist**](./docs/demo-checklist.md) - قائمة تجهيز العرض
- [**Presentation Outline**](./docs/presentation-outline.md) - مخطط العرض والأسئلة المتوقعة
- [**Future Work**](./docs/future-work.md) - الميزات المستقبلية
- [**Final Report**](./docs/FINAL-REPORT.md) - التقرير النهائي (أ–و)

---

## 🎓 مشروع التخرج

هذا المشروع جزء من مشروع التخرج للعام الأكاديمي 2024-2025.

**الهدف**: بناء منصة تعليمية تفاعلية للأطفال تعمل بشكل كامل بدون إنترنت، مع التركيز على:
- تجربة مستخدم سلسة (Offline-first PWA)
- إتاحة كاملة (Accessibility WCAG AA)
- أداء ممتاز (Lighthouse 100/100)
- خصوصية تامة (البيانات محلية 100%)

---

## 📄 الرخصة

MIT License - انظر [LICENSE](./LICENSE) للتفاصيل.

---

## 🤝 المساهمة

نرحب بالمساهمات! افتح issue أو pull request.

---

<div align="center">
  <strong>صُنع بحب ❤️ للأطفال 🎈</strong>
</div>
