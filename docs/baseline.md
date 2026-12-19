# Baseline — حالة المشروع قبل مرحلة 1 و2

> قياس فعلي في 2026-12-19 على Linux · Node.js v24.13.0 · npm 11.19.1 · Chromium 156 (`/usr/bin/chromium`) · Lighthouse 13.9.1 · Playwright-core 1.66.
> هذا الملف سجل للخطوة 0: يُقرأ للمقارنة لاحقًا ولا يُحدَّث بأرقام جديدة.

## الأرقام الحالية

| المقياس | القيمة |
|---|---|
| اختبارات Vitest | **12 ملفًا / 30 اختبارًا PASS** (3 unit = 12، 8 integration = 16، offline static = 2) |
| E2E مسمّاة | **106 فحصًا PASS** + `run-e2e.mjs` smoke (`{"ok":true}`) |
| توزيع E2E | reader-rtl 14 · reader-speech 18 · completion 15 · offline 9 · children 8 · a11y 21 · parent-gate 21 |
| axe-core | **10 حالات** (AR/EN) — 0 مخالفات serious/critical |
| أهداف اللمس | 10 فحوص — 0 عناصر أصغر من 44px |
| التباين | **19/19** زوجًا مطلوبًا PASS + 8 أزواج استشارية |
| initial JS | **159.7 KB gzip** (index 91.7 + vendor 68.0) — السقف 200 KB |
| Lighthouse Mobile (`/`) | Performance 100 · Accessibility 100 · Best Practices 100 · CLS 0 · LCP 752.37ms · TBT 42ms |
| اللقطات | **70 PNG** (5 مقاسات × لغتان × 7 شاشات) — 70/70 تدقيق تخطيط |
| قاعدة البيانات | Dexie `BobbySmartKidsDB` v3 (13 جدول v1 + learningSessions/geminiTranscripts v2 + meta v3) |

كل بوابة الجودة PASS قبل بداية العمل: `typecheck`، `test`، `build`، `check:contrast`، وكل سكربتات E2E.

## فحص الأسماء المطلوبة في المهمة

| الاسم في المهمة | مكانه الفعلي |
|---|---|
| StoriesView | `src/features/stories/StoriesView.tsx` |
| LibraryView (progressMap) | `src/features/library/LibraryView.tsx` |
| readingProgress (حقل itemType) | `src/types/models.ts` + `src/database/db.ts` |
| INITIAL_QUIZZES و quizAttempts | `src/database/seed.ts` + `src/database/db.ts` + `src/engines/rewards.ts` |
| syncRemoteStories و contentVersion | `src/database/seed.ts` + `src/types/models.ts` |
| public/content/stories.json | موجود (6 قصص) |
| ChildProfile (dailyGoalMinutes, streakDays) | `src/types/models.ts` |
| learningSessions | `src/database/db.ts` (v2) + `src/engines/screen-time.ts` |
| مخزن backups | `src/database/db.ts` + `src/storage/backup.ts` |
| GamesView و gameResults | `src/features/games/GamesView.tsx` + `src/database/db.ts` |
| ReaderSettingsSheet | `src/features/library/components/ReaderSettingsSheet.tsx` |
| speechAvailable | `src/features/library/BookReader.tsx` |
| scripts/run-e2e.mjs | **الاسم مختلف**: الملف الفعلي `tests/e2e/run-e2e.mjs` |
| scripts/screenshots.mjs | موجود |

لا توجد أسماء مفقودة غير مسار `run-e2e` (استُخدم المسار الفعلي).

## أوامر إعادة القياس

```bash
npm run typecheck && npm test && npm run build && npm run check:contrast
for t in reader-rtl reader-speech completion offline children a11y parent-gate; do node tests/e2e/$t.mjs; done
node tests/e2e/run-e2e.mjs
node scripts/lighthouse.mjs
node scripts/screenshots.mjs
```
