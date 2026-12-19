<!-- LIGHTHOUSE:START -->
## Lighthouse (Mobile, 4× CPU throttling)

- **Performance**: 100/100 ✅
- **Accessibility**: 100/100 ✅
- **Best Practices**: 100/100 ✅
- **CLS**: 0.000 ✅
- **LCP**: 0.75s ✅
- **FCP**: 0.75s
- **TBT**: 42 ms
- **Lighthouse version**: 13.9.1 — measured 2026-12-19T18:47:21.092Z

<!-- LIGHTHOUSE:END -->

# تقرير الجودة — Bobby Smart Kids

> تاريخ التشغيل: 2026-12-19 · بيئة القياس: Linux · Node.js v24.13.0 · Chromium (`/usr/bin/chromium`) · Playwright-core 1.66 · Lighthouse 13.9.1
> كل الأرقام أدناه ناتجة عن تشغيل فعلي لهذه النسخة من المستودع، وليست أرقامًا يدوية.

## 1. Lighthouse — الصفحة الرئيسية (`/`)

أداة القياس: `node scripts/lighthouse.mjs` (يبني `vite preview`، يشغّل Chromium headless على منفذ remote-debugging حر، ثم Lighthouse بوضع mobile: شاشة 390×844، `deviceScaleFactor: 2`، خنق شبكة 150ms RTT / 1638.4Kbps، خنق معالج 4×).

| المقياس | النتيجة | الهدف | الحالة |
|---|---|---|---|
| Performance | 100 | ≥ 90 | ✅ |
| Accessibility | 100 | ≥ 95 | ✅ |
| Best Practices | 100 | ≥ 95 | ✅ |
| CLS | 0.000 | < 0.05 | ✅ |
| LCP | 752.37 ms | < 2500 ms | ✅ |
| FCP | 752.37 ms | — | — |
| TBT | 42 ms | — | — |

- القياس محفوظ في `docs/lighthouse-report.json`؛ أوامر إعادة التوليد في الأسفل.
- ملاحظة: القياس على `/` من ملف تعريف فارغ، أي شاشة الترحيب (أول تشغيل). شاشات المحتوى تُحمَّل كـ chunks منفصلة (انظر القسم 2).

## 2. حجم الحزمة (Initial JS)

الأداة: `npm run build` يشغّل `node scripts/check-bundle.mjs` بعد Vite؛ السكربت يفشل إذا تجاوزت الحزمة الابتدائية 200 KB gzip.

| Chunk | الحجم المضغوط |
|---|---|
| `assets/index-*.js` | 93.9 KB |
| `assets/vendor-*.js` (React/ReactDOM/Scheduler/Zustand) | 68.0 KB |
| **الإجمالي الابتدائي** | **161.9 KB gzip** (السقف 200 KB) |

- المسار الحرج يشمل أيضًا ملفّي خط Cairo 700 (عربي + لاتيني) مُحمَّلين مسبقًا عبر `<link rel="preload" as="font" crossorigin>` مُحقونين وقت البناء في `vite.config.ts` (`fontPreloadPlugin`).
- الشاشات الثقيلة مفصولة: `ParentDashboardView` 51.54 KB gzip، `books-4-6/7-9/10-12` ≈ 20–22 KB gzip لكل فئة، `BookReader` 7.81 KB gzip — تُطلب عند الحاجة فقط.
- إجمالي `dist/` بعد البناء: 3.9 MB (منها 150 كتابًا وكل الأصول والخطوط والأيقونات).

## 3. الاختبارات الآلية

الأمر: `npm test` (Vitest 3.2.7) — **16 ملف اختبار / 52 اختبار ناجح**.

| المجموعة | الملفات | الاختبارات |
|---|---|---|
| Unit (`tests/unit`) | 3 | 12 |
| Integration (`tests/integration`) | 8 | 16 |
| Offline static check (`tests/offline`) | 1 | 2 |
| **الإجمالي** | **12** | **30** |

أمثلة تغطية: حارس `SEED_VERSION` + بصمة كتالوج الكتب، ترقية القاعدة مع الحفاظ على التقدّم، حذف الطفل دون المساس بالأشقاء ومنع حذف آخر طفل، سلامة النسخ الاحتياطي (JSON تالف/إصدار مستقبلي)، فحص ثابت لعدم وجود روابط CDN خارجية أو مفاتيح `AIza…`، أمان PIN (دالة PBKDF2 القديمة)، سلامة محتوى Gemini.

### E2E (Playwright-core + Chromium حقيقي)

الأمر: `npm run build` ثم كل سكربت من `tests/e2e/` على preview محلي. **10 سكربتات = 170 فحص مسمّى PASS + سكربت smoke واحد `ok: true`**، بصفر أخطاء console.

| السكربت | الفحوص | ما يغطيه |
|---|---|---|
| `reader-rtl.mjs` | 14 | تثبيت الفوتر داخل الشاشة، اتجاهات RTL/LTR (أسهم/سحب)، تقليب 3D على ≥768px وslide على الموبايل، reduced-motion |
| `reader-speech.mjs` | 18 | TTS عبر mock: lang، نص الصفحة، حدود الكلمات، تظليل أول كلمة، fallback الجملة بعد 900ms، autoRead، حفظ الصوت/السرعة لكل لغة، إلغاء autoRead عند التقليب السريع، عدم التشغيل في آخر صفحة |
| `completion.mjs` | 15 | dialog/aria-modal/تركيز/focus trap/Esc، live "كسبت ١٥ نجمة"، count-up، FLIP النجمة، تنظيف confetti، مسار إعادة القراءة بلا نجوم |
| `offline.mjs` | 9 | Service Worker نشط، تحكم الصفحة، إقلاع offline، تحميل reader chunk offline، تقليب الصفحات offline، شاشة النهاية offline، حفظ النجوم offline وبعد reload |
| `children.mjs` | 8 | عزل بيانات الطفلين: +15 لكل طفل، كتب منفصلة، نجوم لا تختلط عند التبديل |
| `a11y.mjs` | 35 | 17 فحص axe-core (0 serious/critical) + 17 فحص أهداف لمس (<44px = 0) على 17 حالة AR/EN (منها القصص والاختبار ووضع ليلي) + consoleErrors |
| `stories.mjs` | 24 | رف القصص، عدد الصفحات من البيانات، صفحة الدرس، شارة التقدّم والاستكمال، Toast الاستكمال، النطق stub، نقاط مرة واحدة، اختبار القصة (خروج بلا محاولة، سؤال تطبيق، 100%، ظهور النتيجة في لوحة الأهل)، EN، واستعادة الموضع |
| `certificate.mjs` | 11 | زر الطباعة معطّل قبل أي إنجاز، الشهادة تحتوي الاسم، PDF A4 حقيقي صفحة واحدة AR/EN، والاسم داخل نص PDF عبر pdftotext |
| `tap-words.mjs` | 15 | الضغط على كلمة ينطقها بلغتها بعد إلغاء السابق، 5 ضغطات سريعة يبقى آخرها، القاموس طويل النقر، وضع الكلمات (roving tabindex، الأسهم، Enter)، وaxe |
| `parent-gate.mjs` | 21 | بوابة الرياضيات AR (أرقام عربية-هندية)، إجابة خاطئة = خطأ + سؤال جديد + بقاء القفل، إلغاء/إعادة فتح، حلّ بأرقام عربية-هندية، مخطط SVG، منع حذف آخر طفل، إضافة/تعديل/حذف طفل بتأكيد + بوابة، تصدير JSON يشمل الأطفال، استيراد JSON تالف برسالة واضحة دون فقد بيانات، البوابة الإنجليزية |
| `run-e2e.mjs` | smoke | `{"ok":true}`: تحميل الرئيسية، deep link `/#games` على تحميل بارد، offline reload، جدول 768/LTR؛ `externalRequests: []` و`consoleErrors: []` |

### شاشات axe-core المفحوصة (17 حالة)

`welcome-ar` · `library-ar` · `library-en` · `favorites-ar` · `achievements-ar` · `reader-ar` · `reader-settings-ar` · `parent-gate-ar` · `parent-dashboard-ar` · `stories-ar` · `story-lesson-ar` · `story-quiz-ar` · `stories-night-ar` · `story-lesson-night-ar` · `story-lesson-en` · `stories-en` · `styleguide-ar`

النتيجة: **صفر مخالفات serious/critical** في الـ17 حالة، و**صفر أهداف لمس أصغر من 44px** في نفس الحالات (الفحص يقيس `getBoundingClientRect` لكل عنصر تفاعلي مرئي). axe يُحقن عبر `page.evaluate(axeSource)` لا عبر `addScriptTag` كي يظل متوافقًا مع CSP `script-src 'self'`.

## 4. التباين (check:contrast)

الأمر: `npm run check:contrast` — يقرأ hex القيم من `src/styles/tokens.css` ويحسب WCAG 2.x.

- **19/19 زوجًا مطلوبًا ناجح** (حد 7:1 للنص الأساسي، 4.5:1 للنص/الأزرار، 3:1 للعناصر غير النصية)، من بينها أزواج الوضع الليلي (`--night-*`).
- 8 أزواج استشارية (تدرجات 500 الزخرفية فقط) تُطبع كتحذير ولا تُفشل الأمر؛ استخدامها محصور في الزخارف/الحدود/الظلال.
- القاعدة: نصوص وأيقونات دلالية على `--shelf-700` / `--teal-700` / `--heart-700` مع الأبيض أو الخلفيات الفاتحة المطابقة، لا hex خارج `tokens.css`.

## 5. تدقيق اللقطات والتخطيط (9د)

الأمر: `node scripts/screenshots.mjs` — يمسح ملفات PNG القديمة ثم يولّد **100 لقطة** في `docs/screenshots/` (7.9 MB بعد ضغط PNG إلى 256 لونًا):

- 5 مقاسات: 360×640، 390×844، 768×1024، 1280×800، 1920×1080
- لغتان: AR، EN
- 10 حالات: library، favorites، achievements، stories، story-lesson، reader، completion، library-night، story-night، reader-night
- التسمية: `<viewport>-<lang>-<screen>[-night].png`

**تدقيق تخطيط لكل حالة: 100/100 PASS**، وكل فحص يجب أن يكون صفرًا:

| الفحص | النتيجة |
|---|---|
| تمرير أفقي على مستوى المستند (`scrollWidth - clientWidth`) | 0 |
| ظهور BottomNav تحت 1024px واختفاؤه عند 1024px+ (وخلال القارئ) | مطابق في 100/100 |
| ظهور تنقّل TopBar من 1024px+ | مطابق في 100/100 |
| تقاطع TopBar مع BottomNav | 0 |
| بقاء محتوى `main` تحت BottomNav عند التمرير للنهاية | 0 |
| خروج فوتر القارئ الثابت عن الشاشة | 0 |
| أخطاء console/page | 0 |

## 6. الـ offline و PWA

- Service Worker (`public/sw.js`) + manifest + أيقونات 192/512 (any + maskable).
- `precacheAllAssetsPlugin` في `vite.config.ts` يستبدل قائمة `PRECACHE_URLS` في `dist/sw.js` بكل ملفات `dist` (عدا `sw.js` نفسه) وقت البناء.
- التحديث لا يُطبَّق صامتًا: SW ينتظر `SKIP_WAITING` من زر Toast "تحديث" بعد `controllerchange` وإعادة تحميل واحدة.
- إثبات offline: `tests/e2e/offline.mjs` 9/9 PASS (يشمل إقلاع التطبيق وتقليب الصفحات وإكمال كتاب وحفظ النجوم ثم reload كامل دون شبكة).

## 7. إعادة التوليد

```bash
cd /home/lofy/Desktop/bobby-smart-kids
npm run typecheck
npm test
npm run build                 # يتضمن check-bundle (سقف 200KB)
npm run check:contrast

# E2E (يتطلب dist مبنيًا)
node tests/e2e/reader-rtl.mjs
node tests/e2e/reader-speech.mjs
node tests/e2e/completion.mjs
node tests/e2e/offline.mjs
node tests/e2e/children.mjs
node tests/e2e/a11y.mjs
node tests/e2e/parent-gate.mjs
node tests/e2e/run-e2e.mjs

# قياسات ولقطات
node scripts/lighthouse.mjs    # يحدّث بلوك Lighthouse أعلاه + docs/lighthouse-report.json
node scripts/screenshots.mjs   # يعيد توليد 100 لقطة + التدقيق
```

لأي سكربت E2E: أوقف أي `vite preview` قديم أولًا (`pkill -f "[v]ite preview"`)، فكل سكربت يفتح preview على منفذه ثم يغلقه.

## 8. قيود معروفة

- Chromium headless في هذه البيئة لا يملك أصوات TTS حقيقية (`speechSynthesis.getVoices()` يرجع قائمة فارغة)؛ لذلك اختبارات الكلام تستخدم mock للـ Web Speech API. **اختبار الصوت الفعلي يتطلب جهاز Android/iPhone حقيقي** — الخطوات في `docs/FINAL-REPORT.md` (قسم و) و`docs/tts-limits.md`. مسجّل في `docs/known-issues.md`.
- لا توجد اختبارات على متصفح Safari حقيقي أو أجهزة لوحية فيزيائية في هذه البيئة؛ التغطية عبر Chromium بـ 5 مقاسات والباقات الآلية.
- Lighthouse يقيس صفحة الترحيب (أخف شاشة) وليس كل المسارات؛ أرقام الشاشات الثقيلة (مثل لوحة الأهل) غير مقاسة بـ Lighthouse، لكنها مستبعدة من الحزمة الابتدائية.
