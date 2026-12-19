# التقرير النهائي — Bobby Smart Kids

> **التاريخ**: 2026-12-19 · **البيئة**: Linux (Debian sid) · Node.js v24.13.0 · npm 11.19.1 · Chromium 156.0.8078.129 (`/usr/bin/chromium`) · Lighthouse 13.9.1 · Playwright-core 1.66
> **القاعدة**: كل رقم في القسم (ج) مأخوذ من تشغيل فعلي لهذه النسخة من المستودع. ما لم يُختبر آليًا مذكور صراحة في (هـ) مع خطوة التحقق اليدوي في (و).

---

## (أ) المنفَّذ

### 1. الخطوة 10 — لوحة تحكم الأهل وبوابة الأهل (مكتملة ومختبرة)

- **استبدال PIN ببوابة `MathChallenge`**:
  - `src/features/parent/ParentDashboardView.tsx`: لوحة الأهل لم تعد تستخدم PIN. الدخول يبدأ بشاشة «بوابة الأهل» وزر «فتح بوابة الأهل» الذي يفتح `MathChallenge` بسؤال جديد؛ عند الحل `unlocked=true` وتُحمَّل البيانات (الأطفال، الإعدادات، ملخص التعلم، مساحة IndexedDB).
  - `src/app/App.tsx`: قفل وقت الشاشة يستخدم `MathChallenge` (`unlockGateOpen`) بعنوان «تمديد وقت التعلم»؛ عند الحل يُستدعى `overrideScreenTimeForToday(activeChild.id)` ثم يُغلق القفل.
  - `src/components/ui/MathChallenge.tsx`: نص السؤال `${a} ${+ أو ×} ${b} = ${؟ أو ?}` بأرقام محلية (`localizeDigits(a, lang)`)، أزرار «تأكيد/Confirm» و«إلغاء/Cancel»، حقل «الإجابة/Answer»، خطأ `role="alert"` («الإجابة مش صح، جرّب السؤال الجديد.») مع توليد سؤال جديد، وقبول الأرقام العربية-الهندية والغربية.
  - إعادة استخدام `MathChallenge` لتأكيد **حذف ملف الطفل** («تأكيد حذف ملف الطفل») و**استعادة النسخة** («تأكيد استعادة النسخة») ولتمديد وقت التعلم.

- **إكمال اللوحة**:
  - `ToggleSwitch` (`role="switch"`) بدل مربعات الاختيار الثلاثة في إعدادات المساعد/الرقابة.
  - كل الألوان من tokens (`--surface-2`, `--teal-700`, `--shelf-700`, `--lav-700`, `--mint-700`, `--heart-700`) بلا hex خارج `tokens.css`.
  - كل `input`/`select`/`button` بارتفاع ≥ `var(--tap-min)` (44px) و`aria-label` للحقول.
  - بانر حالة `role="status"`/`role="alert"` بعد العمليات (حفظ، حذف، استعادة، تصدير).
  - تقارير التقدم: **مخطط أعمدة SVG يدوي** (`role="img"`, `aria-label` يتضمن اسم الطفل ونِسب المهارات الثلاث: القراءة والفهم، التفكير والاختبارات، الألعاب والمهارات، `viewBox="0 0 520 168"`) + 4 كروت أرقام (النقاط، الكتب المكتملة، متوسط الاختبارات، الألعاب).
  - ملفات الأطفال: إضافة/تعديل/حذف؛ حذف آخر طفل ممنوع (الزر معطّل عند طفل واحد + `deleteChildCompletely` ترمي خطأ).
  - النسخ الاحتياطي: تصدير JSON/ZIP، استيراد JSON مع رسالة «ملف JSON تالف» دون فقد البيانات، واستعادة عبر تأكيد + بوابة.

- **اختبارات جديدة/محدثة**:
  - `tests/e2e/helpers.mjs`: قراءة السؤال (`readMathQuestion`)، حلّه (`solveMathChallenge`) بأرقام عربية-هندية أو غربية، وإدخال إجابة خاطئة (`submitWrongMathAnswer`).
  - `tests/e2e/parent-gate.mjs` (35 فحصًا): فتح البوابة AR، إجابة خاطئة = تنبيه + سؤال جديد + بقاء القفل، إلغاء وإعادة فتح، حل بأرقام عربية-هندية، وجود مخطط SVG، منع حذف آخر طفل، إضافة/تعديل/حذف طفل بتأكيد وبوابة، تصدير JSON يشمل الأطفال، استيراد JSON تالف، والبوابة الإنجليزية.
  - تحديث `children.mjs` (8/8) و`a11y.mjs` (أُضيفت لقطتا `parent-gate-ar` و`parent-dashboard-ar` فأصبح 21 PASS) و`run-e2e.mjs`.

### 2. الخطوة 9ج — Lighthouse حقيقي

- `scripts/lighthouse.mjs` أُعيد بناؤه: يشغّل `vite preview` على منفذ حر، ثم Chromium headless مباشرة (`--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --no-first-run --remote-debugging-port=<حر> --user-data-dir=<مؤقت>`) مع استطلاع `/json/version`، ثم Lighthouse API عبر `{port}` بإعدادات Mobile (شاشة 390×844، DSF 2، RTT 150ms، 1638.4 Kbps، CPU ×4).
- يفشل السكربت إذا لم تتحقق الأهداف (Perf/A11y/BP ≥ 90/95/95، CLS < 0.05، LCP < 2500ms)، ويكتب `docs/lighthouse-report.json` ويستبدل بلوك `<!-- LIGHTHOUSE:START -->…<!-- LIGHTHOUSE:END -->` في `docs/quality-report.md`.
- `vite.config.ts`: إضافة `fontPreloadPlugin()` الذي يحقن `<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous">` لملفي Cairo 700 (عربي + لاتيني) بعد fingerprinting.
- **النتيجة الفعلية**: Performance 100، Accessibility 100، Best Practices 100، CLS 0، LCP/FCP 752.37ms، TBT 42ms (Lighthouse 13.9.1، `fetchTime: 2026-12-19T18:47:21.092Z`).

### 3. الخطوة 9د — اللقطات والاستجابة

- `scripts/screenshots.mjs` أُعيد بناؤه: 5 مقاسات (360×640، 390×844، 768×1024، 1280×800، 1920×1080) × لغتان (AR/EN) × 7 شاشات (library، favorites، achievements، reader، completion، library-night، reader-night) = **100 لقطة** في `docs/screenshots/` بأسماء `<viewport>-<lang>-<screen>[-night].png` بعد حذف أي PNG قديم تلقائيًا.
- الرحلة تمرّ فعليًا: الترحيب (اسم نور/Noor + تبديل اللغة) ← إكمال كتاب ← وضع الليلي عبر بوابة الأهل (حل سؤال رياضي ← زر «ليلي/Night» ← التحقق `document.documentElement.dataset.theme === 'night'` ← العودة للمكتبة).
- **100/100 تدقيق تخطيط PASS**: تمرير أفقي ≤ 1px، ظهور BottomNav تحت 1024px واختفاؤه في القارئ/الإكمال، ظهور nav الديسكتوب ≥1024px، عدم تقاطع TopBar/BottomNav، بقاء المحتوى داخل الشاشة، بقاء فوتر القارئ داخل الشاشة، عدم بقاء محتوى `main` تحت BottomNav عند التمرير للنهاية، صفر أخطاء console/page.
- تم حذف `scripts/tmp-new-screens.mjs`، وتصحيح أسماء اللقطات في `README.md` (`390x844-ar-library.png`، `390x844-ar-achievements.png`، `390x844-ar-favorites.png`).

### 4. الخطوة 11 — التوثيق

- `docs/FINAL-REPORT.md` (هذا الملف).
- `docs/architecture.md`: مخططات Mermaid (الصورة الكبيرة، المسارات، تدفق القراءة والنجوم، بوابة الأهل، ER لقاعدة Dexie v3، PWA، خط البناء) + تحديث `docs/ARCHITECTURE.md` للإشارة إليه.
- `docs/decisions-log.md`: سجل قرارات كامل بصيغة (القرار — السبب — البديل المرفوض) للخطوات 8–11.
- `docs/quality-report.md`: تقرير الجودة بأرقام فعلية + بلوك Lighthouse المحدّث تلقائيًا.
- `docs/known-issues.md`: القيود والمشاكل المعروفة.
- `docs/presentation-outline.md`: 12 شريحة + 15 سؤالًا/جوابًا صادقًا.
- تحديث `docs/design-decisions.md`, `docs/user-guide.md`, `docs/demo-checklist.md`, `docs/future-work.md`, `README.md`، وتصحيح المستندات القديمة المحمّلة لادعاءات PIN (`docs/SECURITY.md`, `docs/DATABASE.md`, `docs/USER_GUIDE.md`).

### 5. إثراء القصص (تحسين لاحق بعد التسليم الأول)

- **النطاق**: 11 قصة (5 في `INITIAL_STORIES` داخل `src/database/seed.ts` + 6 في `public/content/stories.json`). لم تُمس الكتب الـ150 في `books-*.ts`.
- **طريقة الإثراء**: لا حذف لأي صفحة موجودة — نصوص الصفحات القديمة أُعيدت كتابتها بأسلوب حكائي حي (أصوات، حوار، تكرار، تفاصيل حسية، سؤال للطفل)، وأُضيفت صفحات جديدة **بعد** الصفحات القديمة داخل كل جزء، ثم جزء رابع موحّد «الدرس المستفاد» في كل قصة. لذلك تبقى مؤشرات التقدّم المحفوظة (`currentChapterIndex`/`currentPageIndex`) صالحة.
- **التوصيل للمثبَّتات القديمة**: حقل جديد `contentVersion` في نوع `Story`؛ مسار الترقية في `ensureSeeded` و`syncRemoteStories` يستبدل نص القصة فقط عندما يكون الإصدار الجديد أحدث و**القصة غير مؤرشفة**، ولا يمس `readingProgress` أو المفضلة أو حالة الأرشفة. الترقية الكاملة للقاعدة لم تتغير (v1–v3).
- **التحصين**: قصّ `chapterIdx`/`pageIdx` المستعادة في `StoriesView` حتى لا تتعطل قصة تغيّر محتواها.
- **الإثبات**: اختبار تكامل `tests/integration/story-content-upgrade.test.ts` (2 اختبار) يثبت أن كل قصة مزروعة = 8 صفحات سرد + الصفحة التاسعة «الدرس المستفاد»، وأن التقدّم والمفضلة والأرشفة تبقى كما هي بعد تحديث النص، وأن القصة المؤرشفة لا تُحدّث.
- **النتيجة**: 11 قصة، كل واحدة 8 صفحات سرد ثم الصفحة التاسعة للدرس المستفاد (4 أجزاء لكل قصة)، والحزمة الابتدائية 161.9 KB gzip (داخل السقف).

---

## (ب) الملفات

### كود التطبيق (معدّل)
| الملف | التغيير |
|---|---|
| `src/app/App.tsx` | قفل وقت الشاشة بـ `MathChallenge` + `overrideScreenTimeForToday`؛ استيراد `registerServiceWorker` |
| `src/components/ui/MathChallenge.tsx` | نص السؤال باللغة + أرقام محلية + علامة استفهام حسب اللغة |
| `src/features/parent/ParentDashboardView.tsx` | إزالة PIN من الواجهة، بوابة MathChallenge، ToggleSwitch، tokens فقط، أهداف لمس ≥44px، aria-label، بانر حالة، SVG chart، 4 كروت |
| `src/features/stories/StoriesView.tsx` | قصّ مؤشرات التقدّم المستعادة، إثراء القصص لا يوقف القارئ |
| `src/database/seed.ts` | نصوص القصص الإحدى عشرة المثراة + جزء «الدرس المستفاد» + `contentVersion` + ترقية النص دون مساس التقدّم/الأرشفة |
| `src/types/models.ts` | `contentVersion?: number` في `Story` |
| `vite.config.ts` | `fontPreloadPlugin()` — preload لخطي Cairo 700 (عربي + لاتيني) |
| `public/content/stories.json` | 6 قصص مثراة (4 أجزاء لكل قصة) بنفس معرفات الصفحات القديمة |

### اختبارات (جديدة/معدّلة)
| الملف | ملاحظة |
|---|---|
| `tests/e2e/helpers.mjs` | جديد — مساعدات MathChallenge المشتركة |
| `tests/e2e/parent-gate.mjs` | جديد — 35 فحصًا لبوابة الأهل واللوحة |
| `tests/e2e/children.mjs` | محدّث لبوابة MathChallenge — 8 فحوص |
| `tests/e2e/a11y.mjs` | محدّث + حالتا `parent-gate-ar` و`parent-dashboard-ar` — 21 PASS |
| `tests/e2e/run-e2e.mjs` | smoke محدّث |
| `tests/integration/story-content-upgrade.test.ts` | جديد — تحديث نص القصص دون مساس التقدّم/المفضلة/الأرشفة (2 اختبار) |

### سكربتات
| الملف | ملاحظة |
|---|---|
| `scripts/lighthouse.mjs` | جديد — Lighthouse عبر Chromium remote-debugging + تحديث التقارير |
| `scripts/screenshots.mjs` | جديد — 100 لقطة + 70 تدقيق تخطيط |
| `scripts/tmp-new-screens.mjs` | محذوف |

### وثائق ومخرجات (جديدة/محدّثة)
| الملف | ملاحظة |
|---|---|
| `docs/FINAL-REPORT.md` | جديد — هذا التقرير (أ–و) |
| `docs/architecture.md` | جديد — مرجع معماري Mermaid |
| `docs/decisions-log.md` | جديد — سجل القرارات |
| `docs/quality-report.md` | جديد — أرقام الجودة الفعلية + بلوك Lighthouse |
| `docs/known-issues.md` | جديد — القيود المعروفة |
| `docs/presentation-outline.md` | جديد — 12 شريحة + 15 سؤالًا |
| `docs/design-decisions.md`, `docs/user-guide.md`, `docs/demo-checklist.md`, `docs/future-work.md` | جديدة/محدّثة |
| `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/DATABASE.md`, `docs/USER_GUIDE.md` | محدّثة (إشارة للمعمارية الجديدة / إزالة ادعاءات PIN القديمة) |
| `docs/lighthouse-report.json` | جديد — أرقام Lighthouse الخام |
| `docs/screenshots/*.png` | 100 لقطة (≈13 MB) |
| `README.md` | محدّث: الأرقام، أوامر الاختبار، روابط الوثائق |

### ملفات محمية لم تُمس
- `src/engines/rewards.ts` (+15 نجمة مرة واحدة/كتاب) — دون تغيير.
- `src/database/books/books-4-6.ts`, `books-7-9.ts`, `books-10-12.ts` (150 كتابًا) — دون تغيير.
- مسار الترقية في `src/database/seed.ts` وحارس `SEED_VERSION=1` / البصمة `eef2aea3fe6b6401` — دون تغيير.
- مخطط Dexie v1–v3 وبيانات المستخدم القائمة — لم تُمس؛ الترقيات إضافات آمنة فقط (v2 يطبّع حقول `parentSettings`، v3 يضيف `meta`).

### الـ commits (آخر 3 + commit التوثيق)
1. `ee2dab6` — `feat: math-challenge parent gate, dashboard touch targets and SVG progress chart`
2. `bc6c833` — `perf: Chromium remote-debugging Lighthouse runner and Cairo 700 font preload`
3. `d06a449` — `test: 70-state screenshot matrix with in-page layout audits`
4. commit التوثيق (الخطوة 11) — `docs: architecture, decisions log, quality report, presentation outline and final report`

---

## (ج) الأرقام الفعلية

### 1. Lighthouse — Mobile (4× CPU throttling)
الأمر: `node scripts/lighthouse.mjs` — على `/` (شاشة الترحيب، ملف تعريف فارغ) عبر Chromium 156 headless.

| المقياس | القيمة | الهدف | الحالة |
|---|---|---|---|
| Performance | 100 | ≥ 90 | ✅ |
| Accessibility | 100 | ≥ 95 | ✅ |
| Best Practices | 100 | ≥ 95 | ✅ |
| CLS | 0.000 | < 0.05 | ✅ |
| LCP | 752.37 ms | < 2500 ms | ✅ |
| FCP | 752.37 ms | — | — |
| TBT | 42 ms | — | — |
| Lighthouse | 13.9.1 — 2026-12-19T18:47:21.092Z | — | — |

### 2. حجم الحزمة — `npm run build` (يتضمن `check-bundle`)

| Chunk | gzip |
|---|---|
| `assets/index-*.js` | 93.9 KB |
| `assets/vendor-*.js` (React/ReactDOM/Scheduler/Zustand) | 68.0 KB |
| **Initial JS** | **161.9 KB** (السقف 200 KB ✅) |
| `ParentDashboardView-*.js` (lazy) | 51.54 KB |
| `books-4-6` / `books-7-9` / `books-10-12` (lazy) | 20.00 / 21.09 / 21.85 KB |
| `BookReader-*.js` (lazy) | 7.81 KB |

- `dist/` = 3.9 MB · 23 ملفًا في `dist/assets`.
- خطوط Cairo 700 (عربي + لاتيني) مُ preload في `dist/index.html` بـ `rel=preload as=font type=font/woff2 crossorigin=anonymous`.

### 3. الاختبارات — `npm test` (Vitest 3.2.7)
**16 ملفًا / 52 اختبارًا — كلها PASS**:

| المجموعة | الملفات | الاختبارات |
|---|---|---|
| Unit | 3 (`narrator`, `bobby`, `security-and-safety`) | 12 |
| Integration | 8 (`child-deletion`, `gemini-mock`, `seed-upgrade-preserves-progress`, `seed-version-hash`, `backup-safety`, `seed-version`, `story-content-upgrade`, `db-and-engines`) | 16 |
| Offline static | 1 (`static-check`) | 2 |
| **الإجمالي** | **12** | **30** |

### 4. الاختبارات الطرفية E2E — Playwright-core + Chromium

**10 سكربتات = 170 فحصًا مسمّى PASS** (كلها خرجت exit 0 بصفر FAIL) + `run-e2e.mjs` smoke (`{"ok":true}`):

| السكربت | الفحوص PASS | التغطية |
|---|---:|---|
| `reader-rtl.mjs` | 14 | RTL/LTR، السهام/السحب، 3D على ≥768px وslide على الموبايل، reduced-motion، فوتر القارئ |
| `reader-speech.mjs` | 18 | mock Web Speech: lang، نص الصفحة، حدود الكلمات، تظليل أول كلمة، fallback الجملة 900ms، autoRead، حفظ الصوت/السرعة، إلغاء autoRead عند التقليب السريع، عدم التشغيل في آخر صفحة |
| `completion.mjs` | 15 | dialog/aria-modal/focus trap/Esc، live «كسبت ١٥ نجمة»، count-up، FLIP، تنظيف confetti، إعادة القراءة بلا نجوم |
| `offline.mjs` | 9 | SW نشط، تحكم الصفحة، إقلاع offline، تحميل chunk القارئ، تقليب الصفحات، شاشة النهاية، حفظ النجوم، بقاؤها بعد reload |
| `children.mjs` | 8 | عزل بيانات الطفلين: +15 لكل طفل، كتب منفصلة، نجوم لا تختلط |
| `a11y.mjs` | 21 | 17 حالة axe-core + 17 فحص أهداف لمس + consoleErrors |
| `parent-gate.mjs` | 21 | بوابة MathChallenge (AR/EN)، إجابة خاطئة، إلغاء، أرقام عربية-هندية، SVG chart، منع حذف آخر طفل، إضافة/تعديل/حذف، تصدير، استيراد JSON تالف |
| `run-e2e.mjs` | smoke | `ok: true`، `externalRequests: []`، `consoleErrors: []`، `dirAttr: ltr` |

### 5. الإتاحة (axe-core + أهداف اللمس)
- **17 حالة axe-core** (0 مخالفات serious/critical): `welcome-ar`, `library-ar`, `library-en`, `favorites-ar`, `achievements-ar`, `reader-ar`, `reader-settings-ar`, `parent-gate-ar`, `parent-dashboard-ar`, `styleguide-ar`.
- **17 فحص أهداف لمس** على نفس الحالات: **0** عناصر أصغر من 44px.
- **1** فحص consoleErrors — PASS → **35/35** في `a11y.mjs`.
- ملاحظة: axe-core يُحقن عبر `page.evaluate(axeSource)` توافقًا مع CSP `script-src 'self'`.

### 6. التباين — `npm run check:contrast`
- **19/19 زوجًا مطلوبًا PASS**: نص الصفحة `--ink/--bg` 14.13:1 (AAA)، نصوص الفئات على خلفياتها 4.80–6.23:1، الأبيض على أزرار/شرائح 700 بين 5.17 و6.77:1، عناصر غير نصية ≥ 4.91:1، وأزواج الوضع الليلي الستة بين 8.61 و15.12:1.
- **8 أزواج استشارية** (درجات 500 الزخرفية + قلب المفضلة) تُطبع كتحذير ولا تُفشل الفحص.

### 7. اللقطات والاستجابة
- `node scripts/screenshots.mjs` — **100 PNG** (≈13 MB) في `docs/screenshots/`.
- التوزيع: 5 مقاسات × 2 لغة × 7 شاشات (لكل مقاس/لغة: library, favorites, achievements, reader, completion, library-night, reader-night).
- **100/100 تدقيق تخطيط PASS** (تفاصيل الفحوص في `docs/quality-report.md` القسم 5).

### 8. الـ offline و PWA
- 9/9 فحوص `offline.mjs` PASS — أُثبت الإقلاع الكامل دون شبكة، تحميل chunk القارئ، تقليب الصفحات، شاشة النهاية، حفظ النجوم، وبقاؤها بعد reload.
- `dist/sw.js` بعد البناء يحتوي `PRECACHE_URLS` بكل ملفات `dist` (عدا `sw.js`).
- التحديث بموافقة: `Toast` بزر «تحديث» → `SKIP_WAITING` → reload واحد.

### 9. بوابة الجودة الكاملة (آخر تشغيل)
| الأمر | النتيجة |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm test` | 16 ملفًا / 52 اختبارًا PASS |
| `npm run build` | exit 0 — 161.9 KB initial JS (≤ 200 KB) |
| `npm run check:contrast` | exit 0 — 19/19 |
| `reader-rtl` / `reader-speech` / `completion` / `offline` / `children` / `a11y` / `parent-gate` / `run-e2e` | كلها exit 0 — 0 FAIL |
| `node scripts/lighthouse.mjs` | 100/100/100 — CLS 0 — LCP 752.37ms |
| `node scripts/screenshots.mjs` | exit 0 — 100 لقطة / 70 تدقيق PASS |

---

## (د) القرارات (ملخص — التفاصيل في `docs/decisions-log.md`)

| المجال | القرار | البديل المرفوض |
|---|---|---|
| بوابة الأهل | `MathChallenge` (سؤال حسابي متجدد، أرقام محلية، قبول عربي-هندي/غربي، خطأ = تنبيه + سؤال جديد) بدل PIN؛ يُستخدم للدخول، حذف الطفل، الاستعادة، وتمديد وقت الشاشة | PIN/PBKDF2 مع إعداد واستعادة (سر قابل للمراقبة وخطوة إضافية) |
| بقايا PIN | إبقاء `security/pin.ts` واختباراته وحقول schema دون ربط بالواجهة | حذفها الآن (يمس schema/اختبارات) |
| اللوحة | `ToggleSwitch` (role=switch)، tokens فقط، أهداف ≥44px، aria-label لكل حقل، بانر status/alert | ألوان slate/amber… الجاهزة أو hex حر |
| التقارير | SVG يدوي (`role="img"` بوصف كامل) + 4 كروت | إضافة مكتبة charts (وزن زائد) |
| حذف الطفل | منع حذف آخر طفل + تأكيد عبر MathChallenge + transaction على 9 جداول | السماح بحذف الأخير وإنشاء بديل تلقائي |
| PWA | SW يدوي + manifest + precache كامل عبر plugin + تحديث بموافقة Toast | `vite-plugin-pwa` أو تحديث صامت |
| Lighthouse | تشغيل Chromium مباشرة بـ remote debugging + Lighthouse API + فشل تحت الأهداف + تحديث التقرير تلقائيًا | `chrome-launcher`/CLI (تعطل NO_FCP) أو أرقام يدوية |
| الخطوط | preload لـ Cairo 700 (عربي + لاتيني) وقت البناء | CDN (يمنع offline) أو base64 (تضخم CSS) |
| اللقطات | 100 لقطة + تدقيق تخطيط داخل الصفحة + حذف القديم + تسمية `<viewport>-<lang>-<screen>[-night]` | لقطات يدوية أو أسماء مختلطة |
| اختبار a11y | حقن axe عبر `page.evaluate` + فحص لمس ≥44px | تخفيف CSP أو فحص عيني |
| التباين | 19 زوجًا مطلوبًا من `tokens.css` + 8 استشارية | تدقيق يدوي |
| النجوم | +15 مرة واحدة/كتاب عبر `rewards.ts` (دون لمسه) ومنع إعادة القراءة من `handleFinishBook` | منح النجوم لكل إكمال |
| المحتوى | 150 كتابًا (3×50) lazy chunks + حارس `SEED_VERSION`/hash | ضمّ الكتب في الحزمة الابتدائية أو hash وقت التشغيل |
| الوثائق | `docs/architecture.md` مرجعًا حيًا وإشارة من `ARCHITECTURE.md`؛ تصحيح ادعاءات PIN القديمة | إبقاء الوثائق القديمة كما هي |

---

## (هـ) القيود والمشاكل المعروفة (التفاصيل في `docs/known-issues.md`)

1. **أصوات TTS الحقيقية غير قابلة للتحقق الآلي في هذه البيئة**: Chromium headless يعيد `speechSynthesis.getVoices() = []`؛ اختبارات الصوت (`reader-speech.mjs` 18/18) تتحقق من منطق التطبيق عبر mock كامل. **النطق الفعلي يحتاج جهاز Android/iPhone حقيقيًا** — الخطوات في القسم (و).
2. **لا تغطية آلية على Safari/iOS أو أجهزة لوحية فيزيائية**: التغطية الحالية Chromium على Linux عبر 5 مقاسات و100 لقطة مدرّقة تخطيطيًا.
3. **Lighthouse يقيس `/` (شاشة الترحيب) فقط**: المسارات الثقيلة lazy (`ParentDashboardView` 51.54 KB gzip، `BookReader`، الكتب) غير مقيسة بـ Lighthouse؛ مغطاة بـ e2e وقياس chunks.
4. **بقايا PIN (دين تقني)**: الموديول والحقول باقيان دون استدعاء من الواجهة؛ غير مؤثر على الاستخدام.
5. **متطلب بيئة**: السكربتات (lighthouse/screenshots/e2e) تعتمد على Chromium في `/usr/bin/chromium`؛ على جهاز آخر ثبّت Chromium أو عدّل المسار.

**غير مغطى آليًا أيضًا**: اختبار قارئ الشاشة الفعلي (NVDA/VoiceOver) — إجراء يدوي موصى به؛ اختبار التثبيت PWA على جهاز حقيقي — القسم (و).

---

## (و) خطوات التحقق اليدوي بالتفصيل

> الهدف: إثبات «اقرأ لي» بصوت حقيقي على Android/iPhone، وتثبيت PWA على جهاز العرض، وتوثيق النتائج. سجّل لكل تجربة: **الجهاز/النظام/المتصفح + اسم الصوت الظاهر + ما لوحظ في تظليل الكلمة + النتيجة (نجح/فشل)**.

### 0) تحضير النشر/الوصول (شرط HTTPS)
- **الأسهل**: ادفع `main` ليعمل `.github/workflows/pages.yml` → GitHub Pages (HTTPS). افتح الرابط الناتج على كل جهاز.
- **بديل محلي للديسكتوب**: `npm run build && npx vite preview --port 4175` ثم `http://localhost:4175` (localhost يُعد سياقًا آمنًا).
- **بديل Android عبر USB**: `adb reverse tcp:4175 tcp:4175` مع preview على 4175 ثم افتح `http://localhost:4175` في Chrome على الهاتف.
- **لا تستخدم** `http://192.168.x.x` على الهاتف: بلا HTTPS لن يعمل Service Worker ولن يظهر تثبيت PWA.

### 1) Android — إعداد الصوت + اختبار «اقرأ لي»
1. **تثبيت صوت عربي**: الإعدادات → النظام → اللغات والإدخال → إخراج تحويل النص إلى كلام (Text-to-speech) → المحرك المفضل: Google Speech Recognition & Synthesis → إعدادات المحرك (⚙️) → تثبيت بيانات الصوت → **العربية** (واللغات الإنجليزية أيضًا). انتظر انتهاء التثبيت. (المسارات تختلف قليلًا بين Samsung/Xiaomi: عادةً الإدارة العامة → اللغة والإدخال → تحويل النص إلى كلام.)
2. افتح الرابط في **Chrome**. إن كنت تستخدم `adb reverse` فافتح `http://localhost:4175`؛ أضف `chrome://inspect` على الديسكتوب إن أردت رؤية console الهاتف.
3. **الترحيب**: اكتب اسمًا (مثل «نور»)، اختر أفاتار، اللغة «العربية» → «يلا نبدأ! 🚀».
4. افتح أول كتاب من المكتبة، انتقل لصفحة بها نص.
5. اضغط **🔊** («اقرأ لي»). تحقق من:
   - خروج صوت عربي واضح من مكبر الهاتف (ارفع الوسائط إلى 70%).
   - **التظليل**: الكلمة المقروءة تُظلَّل أثناء الكلام (Google TTS عادةً يدعم `onboundary`)؛ إن لم يحدث، يجب أن تُظلَّل الجملة/النص بعد ~900ms (fallback). سجّل أي السلوكين حدث.
6. **إعدادات القراءة ⚙️**: جرّب حجم الخط (أ+/أ−)، الوضع (فاتح/دافئ/ليلي)، السرعة (بطيء/عادي/سريع)، قائمة «صوت القراءة» (يجب أن تظهر أصوات النظام العربية/الإنجليزية)، و«اقرأ الصفحة الجديدة تلقائيًا». أغلق الكتاب وأعد فتحه ثم اقرأ كتابًا آخر: يجب أن تبقى التفضيلات (محفوظة في localStorage).
7. **autoRead**: مع تفعيل «اقرأ الصفحة الجديدة تلقائيًا»، اقلب الصفحة → ابدأ القراءة تلقائيًا؛ اقلب بسرعة أثناء الكلام → يجب أن يُلغى الكلام السابق ويبدأ الجديد؛ في آخر صفحة لا تبدأ قراءة تلقائية.
8. **الإنجازات**: اقلب حتى آخر صفحة → «أنهيت الكتاب! 🎉» → تحقق من شاشة الإكمال (Confetti، عدّاد +15 نجمة، النجمة الطايرة). ثم أعد فتح نفس الكتاب وأكمله مرة ثانية → يجب ألا تُضاف نجوم («قريته قبل كده»).
9. **تبديل اللغة**: بدّل إلى English من TopBar → افتح كتابًا إنجليزيًا → 🔊 → تحقق من صوت إنجليزي + اتجاه LTR + التقليب.
10. **وضع الطيران**: فعّل Airplane Mode → أغلق التطبيق وأعد فتحه من التطبيق المثبّت/المتصفح → يجب أن تعمل المكتبة والقراءة و«اقرأ لي» (الأصوات محلية) وتقليب الصفحات والإنجازات. أعد تشغيل الصفحة (reload) وتأكد من بقاء النجوم.
11. **لوحة الأهل**: تبويب «الأهل» → «فتح بوابة الأهل» → جرّب إجابة خاطئة أولًا (يجب ظهور تنبيه أحمر وسؤال جديد) ثم حل السؤال الصحيح → تُفتح اللوحة؛ اعرض التقارير ومخطط SVG؛ فعّل الوضع «ليلي»؛ جرّب حذف آخر طفل (يجب أن يكون الزر معطّلًا).

### 2) Android — تثبيت PWA والتحقق منه
1. من Chrome على الرابط (HTTPS أو `http://localhost:4175` عبر adb): القائمة ⋮ → **«تثبيت التطبيق» / Install app** (أو «إضافة إلى الشاشة الرئيسية»).
2. أكّد التثبيت. يجب ظهور أيقونة «بوبي الذكية» على الشاشة الرئيسية/درج التطبيقات.
3. افتح التطبيق **من الأيقونة** (وليس من المتصفح): يجب أن يفتح بلا شريط عنوان (standalone) ويعمل دون إنترنت.
4. **اختبار offline كامل**: شغّل Airplane Mode → أغلق التطبيق من Recents → أعد فتحه من الأيقونة → المكتبة → كتاب → تقليب → 🔊 «اقرأ لي» → إكمال → +15 نجمة → reload (إغلاق/فتح) → البيانات باقية.
5. **اختبار التحديث بموافقة (اختياري)**: بعد إعادة نشر نسخة جديدة، افتح التطبيق القديم → يجب ظهور Toast «فيه تحديث جديد جاهز للتثبيت» مع زر «تحديث» ولا يُستبدل شيء قبل الضغط. اضغط «تحديث» → إعادة تحميل واحدة → النسخة الجديدة.

### 3) iPhone/iPad — إعداد الصوت + اختبار «اقرأ لي»
1. **تثبيت صوت عربي**: Settings → Accessibility → Spoken Content → Voices → Arabic → اختر صوتًا (مثل Maged/Majed) → نزّله وانتظر اكتمال التنزيل. كرر لـ English → English (US/UK) لاختبار الكتب الإنجليزية.
2. أوقف المفتاح الجانبي **Mute** (إن وُجد)، وارفع الصوت إلى ~70%.
3. افتح الرابط في **Safari** (iOS 16.4+ مستحسن). أكمل شاشة الترحيب كما في Android (لاحظ اتجاه RTL في الواجهة).
4. افتح كتابًا واضغط **🔊** («اقرأ لي»):
   - يجب سماع الصوت العربي (Web Speech API بأصوات النظام؛ التشغيل يبدأ بلمسة المستخدم).
   - لاحظ التظليل: Word highlight إن أرسل النظام `onboundary`؛ وإلا fallback الجملة/النص بعد 900ms (سلوك متوقع وموثّق في `docs/tts-limits.md`).
   - جرّب الإعدادات: السرعة، الصوت (قائمة أصوات Safari قد تحتاج إعادة فتح التطبيق بعد تنزيل الصوت)، حجم الخط، وضع القراءة، و«اقرأ الصفحة الجديدة تلقائيًا».
5. أعد فتح كتاب آخر للتأكد من بقاء التفضيلات. اختبر كتابًا إنجليزيًا (LTR وصوت إنجليزي).
6. **ملاحظات iOS الشائعة**:
   - إن لم يصدر صوت: تأكد من عدم كتم المفتاح الجانبي، ارفع الصوت، وتأكد من تنزيل الصوت في الإعدادات ثم **أغلق التطبيق من مبدّل التطبيقات وأعد فتحه** (قائمة الأصوات تُحدَّث غير متزامنة عبر `voiceschanged`).
   - إن ظهرت قائمة الأصوات فارغة: غالبًا لم يكتمل تنزيل الصوت أو أن Safari لم يُحدَّث القائمة بعد — أعد فتح التطبيق.
   - لا تعتمد على الكلمات المظلّلة على كل الأصوات؛ fallback الجملة موجود لهذا السبب.
7. **الإنجاز**: أكمل كتابًا → شاشة الإكمال + 15 نجمة؛ أعد إكماله → بلا نجوم.
8. **وضع الطيران**: فعّل Airplane Mode → افتح التطبيق المثبّت من الشاشة الرئيسية → يجب أن يعمل كل شيء (مكتبة/قارئ/«اقرأ لي»/إنجازات). أعد فتح التطبيق بعد إغلاقه وتأكد من بقاء النجوم.

### 4) iPhone/iPad — تثبيت PWA
1. في **Safari** على رابط HTTPS: زر المشاركة ↑ → **«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)** → «إضافة».
2. افتح التطبيق من الأيقونة (يظهر standalone بلا شريط Safari).
3. أكمل فحص offline أعلاه (Airplane Mode → إغلاق/إعادة فتح من الأيقونة).
4. ملاحظة: Safari لا يعرض زر «Install» كما Chrome؛ الحمل/التخزين المسبق يعتمدان على HTTPS وService Worker (مدعوم من iOS 11.3+).

### 5) جهاز العرض (لابتوب/ديسكتوب) — التثبيت واختبار الصوت
1. ثبّت صوت النظام أولًا:
   - **Windows**: Settings → Time & Language → Speech → Add voices → Arabic (Egypt/Saudi). ثم أغلق Chrome/Edge كليًا وأعد فتحه.
   - **macOS**: System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Arabic → نزّل الصوت؛ ثم أعد فتح Chrome.
2. شغّل `npm run build` ثم `npx vite preview --port 4175` (أو استخدم رابط HTTPS المنشور) وافتحه في Chrome/Edge.
3. **التثبيت**: اضغط أيقونة التثبيت في شريط العنوان أو ⋮ → «تثبيت التطبيق» → «تثبيت»؛ افتح النافذة المستقلة.
4. **فحص الأصوات في console** (اختياري): افتح DevTools → Console واكتب:
   ```js
   speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('ar'))
   ```
   يجب أن تعيد قائمة غير فارغة بأسماء الأصوات (مثل Google/Microsoft/Majed). إن كانت فارغة فراجع خطوة تثبيت الصوت وأعد تشغيل المتصفح.
5. افتح كتابًا عربيًا → 🔊 «اقرأ لي» ← تحقق من الصوت والتظليل وحدود الكلمات؛ ثم كتابًا إنجليزيًا. جرّب السرعات و«اقرأ الصفحة الجديدة تلقائيًا» ووضع القراءة الليلي.
6. **فحص offline على الديسكتوب**: أغلق الشبكة (DevTools → Network → Offline أو وضع الطيران) → reload → يجب أن يفتح التطبيق وتعمل الكتب والقراءة الصوتية؛ افتح `dist/`؟ لا، لا تستخدم `file://` (Service Worker لا يعمل معها) — استخدم التثبيت أو preview.
7. **لوحة الأهل**: «الأهل» → حل سؤال البوابة → تحقق من التقارير ومخطط SVG ومنع حذف آخر طفل وتصدير/استيراد JSON.
8. **فحص أخطاء console**: يجب أن تبقى Console بلا أخطاء حمراء خلال الرحلة.
9. (اختياري) بعد عرض شاشة الإكمال، تأكد من عمل زر «الكتاب اللي بعده» ومن عدم تكرار النجوم عند إعادة الإكمال.

### 6) جدول توثيق النتائج (يُملأ عند الجولة اليدوية)

| # | الجهاز / النظام / المتصفح | الحالة | اسم الصوت العربي | تظليل كلمة / fallback جملة | نتيجة «اقرأ لي» | نتيجة التثبيت PWA | نتيجة offline | التاريخ | ملاحظات |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Android — [الموديل/الإصدار] — Chrome |  |  |  |  |  |  |  |  |
| 2 | iPhone — [الموديل/iOS] — Safari |  |  |  |  |  |  |  |  |
| 3 | Laptop — [OS] — Chrome/Edge |  |  |  |  |  |  |  |  |

> بعد إتمام الجولة اليدوية: أضف النتائج في قسم «التحقق اليدوي» من `docs/quality-report.md` وضع لقطة/تسجيلًا إن أمكن تحت `docs/screenshots/manual/`. لا تُغيّر أرقام Lighthouse أو الاختبارات؛ هي مقيسة على بيئة البناء الموضحة أعلاه.

---
---

# الجولة الثانية: مهمة التحسينات (مرحلة 1 و2)

> نُفّذت الجولة الثانية فوق الجولة الأولى على نفس المستودع. التوثيق التفصيلي في `docs/decisions-log.md` و`docs/quality-report.md` و`docs/baseline.md` و`docs/content-review.md`.

## (أ) المنفَّذ بندًا بندًا

| البند | المنفَّذ | الإثبات |
|---|---|---|
| 1 · E2E للقصص | `tests/e2e/stories.mjs`: رف القصص → القارئ → المشي على كل الصفحات (العدد مقروء من IndexedDB) → صفحة الدرس → النطق بـ stub → منح النقاط مرة واحدة → اختبار القصة → EN → استعادة الموضع. مسار المتصفح من `CHROMIUM_PATH`، وانتظار الخادم والتنقّل بلا timeouts ثابتة. `run-e2e.mjs` أصبح مشغّل الحزمة الكاملة. | 24 فحصًا PASS × 3 تشغيلات متتالية |
| 2 · اختبار لكل قصة | 11 اختبارًا (33 سؤالًا) في `public/content/quizzes.json`، 3 أسئلة لكل قصة: فهم + قيمة + تطبيق مفتوح (`acceptAny`) يُحتسب كاملًا مع تعليق لطيف لكل خيار. مزامنة upsert بالمعرّف عند `contentVersion` أحدث فقط، ولا تمس `quizAttempts`. `quizId` مربوط بكل القصص، والزر يظهر في صفحة الدرس. | اختبار تكامل للمزامنة (2) + E2E |
| 8+9 · شارات القصص | `progressMap` بمفتاح `itemType:itemId`؛ شريط تقدّم + «كمّل من صفحة N» + «✓ مكتملة» على بطاقة القصة، و`aria-label` بالحالة، وToast استكمال في القارئ. دالة نقية `storyBadge`. | اختبار وحدة (5) + E2E |
| 17 · CI | `.github/workflows/ci.yml`: typecheck → test → contrast → build → Chromium → كل E2E (+axe)، مع `concurrency` و`timeout 25` ورفع artifacts عند الفشل، و`.nvmrc`، وشارة README. | تحقق من بيئة نظيفة: `rm -rf node_modules` → `npm ci` → كل الأوامر PASS (`act` غير مثبت) |
| 25 · axe للقصص | 7 حالات جديدة في `a11y.mjs` (قصص/درس/اختبار AR، ليلي AR، درس/رف EN) = 17 حالة. أُصلح تباين serious في أزرار القصص والاختبارات وشرائحها، والـ select في الليلي، و`BottomNav` صار معتمًا. حد اللمس 44px مفروض لعناصر القصص والاختبارات. | 35/35 PASS |
| 10 · شهادة الطباعة | قالب A4 مخفي يُرسم عبر `createPortal` ويُعرض في `@media print` فقط، فيه الاسم والكتب/القصص وأحدث 5 عناوين والنجوم والتاريخ. الزر معطّل مع رسالة تشجيعية قبل أي إنجاز. | `certificate.mjs`: 11 فحصًا + PDF حقيقي صفحة واحدة AR/EN والاسم في نصه |
| 7 · الكلمة/القاموس | الضغط على كلمة يلغي السرد وينطقها وحدها؛ ضغط مطوّل يفتح معنًى مبسطًا وزر «اسمعها»؛ قاموس lazy ضمن precache. «وضع الكلمات (كيبورد)» اختياري بـ roving tabindex وأسهم حسب اتجاه اللغة وEnter. توسيع مساحة اللمس عموديًا فقط. | `tap-words.mjs`: 15 فحصًا + axe |
| 13 · التقرير الأسبوعي | دالة نقية `buildWeeklyReport` على 7 أيام محلية مقابل السبعة السابقة: دقائق يومية (الأيام الفارغة = صفر)، أعلى 3 عناصر، متوسط الاختبارات، المكتمل، والفرق. مخطط SVG + 3 كروت + تصدير JSON + طباعة A4. | 6 اختبارات تكامل بمنتصف الليل وأيام فارغة |
| 20 · manifest | اختصارات المكتبة/الألعاب/المساعد مع deep links عبر hash تعمل على إقلاع بارد، أيقونة 96px، ولقطتا wide/narrow، وسكربت `check:manifest` يتحقق من المسارات والملفات والمقاسات. | smoke: `hashRoute: "games"` + Manifest OK |
| 12 · الهدف والسلسلة | حلقة هدف يومي + نص «X من Y دقيقة» + سلسلة محسوبة، واحتفال مرة واحدة يوميًا بلا نجوم (rewards.ts محمي). الهدف 5/10/15/20 من لوحة الأهل. `screen-time` صار يستخدم اليوم المحلي. | 9 اختبارات وحدة (منتصف الليل، يوم فارغ، مهلة يوم، تغيير الهدف) |
| 3 · إثراء كتب 4-6 | **اختياري حسب الوقت — لم يُنفَّذ في هذه الجولة (0 كتاب)**؛ الكتب الـ150 كما هي. | — |

## (ب) الملفات

| المجموعة | الملفات |
|---|---|
| كود التطبيق | `src/app/App.tsx` · `src/components/ui/BottomNav.tsx` · `src/database/seed.ts` · `src/engines/screen-time.ts` · `src/features/achievements/AchievementsView.tsx` · `src/features/dashboard/DashboardView.tsx` · `src/features/favorites/FavoritesView.tsx` · `src/features/library/BookReader.tsx` · `src/features/library/LibraryView.tsx` · `src/features/library/progressKey.ts` (جديد) · `src/features/library/components/ReaderSettingsSheet.tsx` · `src/features/parent/ParentDashboardView.tsx` · `src/features/parent/weeklyReport.ts` (جديد) · `src/features/quizzes/QuizzesView.tsx` · `src/features/stories/StoriesView.tsx` · `src/store/useAppStore.ts` · `src/types/models.ts` · `src/utils/localDate.ts` (جديد) · `src/styles/base.css` |
| محتوى | `public/content/quizzes.json` (جديد) · `dictionary.ar.json` · `dictionary.en.json` · `stories.json` (contentVersion 4) |
| PWA | `public/manifest.webmanifest` · `icon-96.png` · `public/assets/screenshots/{wide,narrow}-library.png` |
| سكربتات | `scripts/check-manifest.mjs` (جديد) · `scripts/screenshots.mjs` |
| اختبارات | `tests/e2e/{stories,certificate,tap-words}.mjs` (جديدة) · تحديث `{a11y,children,completion,offline,parent-gate,reader-rtl,reader-speech,run-e2e}.mjs` · `tests/integration/{quiz-content-sync,weekly-report}.test.ts` (جديدة) · `tests/unit/{progress-badge,local-date}.test.ts` (جديدة) |
| CI | `.github/workflows/ci.yml` (جديد) · `.nvmrc` |
| وثائق | `docs/{baseline,content-review}.md` (جديدان) · تحديث `quality-report` · `known-issues` · `decisions-log` · `design-decisions` · `architecture` · `presentation-outline` · `demo-checklist` · `user-guide` · `future-work` · `README.md` · `docs/screenshots` (100) |

## (ج) الأرقام الفعلية

| المقياس | القيمة |
|---|---|
| Vitest | **16 ملفًا / 52 اختبارًا PASS** |
| E2E | **10 سكربتات / 170 فحصًا PASS** + smoke (`ok:true`, `hashRoute: games`) |
| axe-core | **17 حالة / 35 فحصًا PASS** — صفر serious/critical، صفر أهداف <44px |
| التباين | **19/19** زوجًا مطلوبًا PASS + 8 استشارية |
| initial JS | **161.9 KB gzip** (index 93.9 + vendor 68.0) — السقف 200 KB |
| Lighthouse | آخر قياس ناجح: **100/100/100** · CLS 0 · LCP 752.37ms · TBT 42ms (2026-12-19T18:47:21Z) — إعادة القياس الأخيرة فشلت بـ NO_FCP مرتين (known-issues #9) |
| اللقطات | **100 PNG / 100 تدقيق تخطيط PASS** (5 مقاسات × لغتان × 10 حالات) — 7.9 MB بعد ضغط PNG |
| manifest | 3 اختصارات · 2 لقطتان · 5 أيقونات — `check:manifest` PASS |
| CI | كل خطوات الـ workflow PASS من بيئة نظيفة (`npm ci` جديد)؛ `act` غير مثبت |

## (د) القرارات (الملخص)

- اختبار التطبيق: كل الخيارات مقبولة وتُحتسب كاملة بالتعليق؛ الدرجة لا تعاقب رأيًا.
- مزامنة المحتوى: upsert بالمعرّف عند `contentVersion` أحدث فقط، ولا مساس بتقدّم الطفل أو محاولاته أو أراشيف ولي الأمر.
- الشهادات والتقارير: طباعة HTML/A4 عبر portal وإخفاء `#root` بدل مكتبة PDF.
- الكلمات: تفاعل المؤشر دائمًا، والكيبورد عبر وضع اختياري بـ roving tabindex.
- السلسلة: أيام محلية متتالية بمهلة يوم واحد قبل الانكسار.
- الهدف اليومي: احتفال بلا نجوم لأن `rewards.ts` محمي ولا API مناسب.
- CI مستقل عن النشر. المجموعة الكاملة التفصيلية في `docs/decisions-log.md`.

## (هـ) المشاكل المعروفة

1. أصوات TTS الحقيقية لا تُختبر آليًا هنا (Chromium headless بلا أصوات) — الاختبارات mock.
2. لا تغطية آلية على Safari/iOS أو أجهزة حقيقية.
3. Lighthouse يقيس `/` فقط؛ والقياس الأخير فشل بـ NO_FCP مرتين (الحالة #9).
4. بقايا PIN بلا مستهلك UI (دين تقني).
5. سكربتات القياس تحتاج Chromium في `CHROMIUM_PATH` (افتراضي `/usr/bin/chromium`).
6. `act` غير مثبت؛ الـ CI workflow لم يُشغّل محليًا، لكن كل أوامره نُفذت من بيئة نظيفة.
7. استخراج نص PDF يعتمد على `pdftotext` (وإلا SKIP).
8. لقطات الـ manifest لا تُعاد توليدها تلقائيًا.

التفاصيل الكاملة في `docs/known-issues.md`.

## (و) المطلوب يدويًا

1. **اختبار «اقرأ لي» على Android وiPhone حقيقيين**: الخطوات الكاملة في القسم (و) من الجولة الأولى أعلاه (تنزيل الصوت العربي، التظليل/fallback، autoRead، الإعدادات، الطيران).
2. **مراجعة محتوى `docs/content-review.md`**: 11 اختبارًا (33 سؤالًا) مولّدة تحتاج قراءة بشرية للمفردات والصدق واللغة الإنجليزية.
3. **تجربة الطباعة على طابعة حقيقية**: شهادة الإنجاز والتقرير الأسبوعي (A4، صفحة واحدة لكل منهما) — تحقق آلي من PDF فقط.
4. **تثبيت PWA على جهاز العرض**: HTTPS أو localhost، ثم فتح الأيقونة standalone واختبار offline.
5. **إعادة قياس Lighthouse** على جهاز/جلسة أخرى وتحديث `docs/quality-report.md` (السكربت يفعلها تلقائيًا عند النجاح).
6. **التحقق من أول تشغيل لـ CI على GitHub** بعد الـ push (شارة README).
