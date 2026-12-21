# المعمارية — Bobby Smart Kids

مرجع معماري حي لنسخة المشروع الحالية (React 19 + TypeScript strict + Vite 6 + Dexie 4 + Zustand 5 + PWA يدوي). لا يحتوي هذا المستند ادعاءات غير مقيسة؛ الأرقام في `docs/quality-report.md`.

---

## 1. الصورة الكبيرة

```mermaid
flowchart TB
  subgraph Device["جهاز المستخدم — نطاق الثقة الكامل"]
    UI["App Shell<br/>React 19 + Tailwind<br/>src/app/App.tsx"]
    Views["12 عرض/مسار<br/>lazy chunks عبر React.lazy"]
    Store["Zustand store<br/>route/lang/theme/reader/speechPrefs"]
    Engines["Engines<br/>rewards.ts · learning.ts · screen-time.ts · teasers.ts"]
    DB[("IndexedDB — Dexie v5<br/>BobbySmartKidsDB<br/>15 جدولًا + meta")]
    SW["Service Worker + Cache API<br/>public/sw.js (precache كامل)"]
    LS["localStorage<br/>bobby.autoRead · bobby.speechPrefs<br/>bobby.appTheme · mute"]
    Backup["src/storage/backup.ts<br/>JSON / ZIP (zod + JSZip)"]
    TTS["ElevenLabs TTS/STT<br/>عبر خادم server/ فقط"]
  end

  subgraph External["حد خارجي وحيد — تشغيل صريح من المستخدم"]
    VoiceServer["Bobby Voice Server<br/>server/ + ElevenLabs API"]
    Broker["Token broker اختياري<br/>127.0.0.1:4001 (اختباري)"]
  end

  UI --> Views
  UI --> Store
  Views --> Engines
  Views --> DB
  Engines --> DB
  Views --> TTS
  Store --> LS
  Views --> Backup
  Backup --> DB
  UI -. "طلب أصول" .-> SW
  SW -. "cache-first للـ assets" .-> UI
  Views -. "ميكروفون + HTTPS إلى خادمنا (مساعد صوتي + قراءة)" .-> VoiceServer
  Views -. "token مؤقت (اختياري)" .-> Broker
```

**مبادئ ثابتة:**

- **Local-first**: كل البيانات الوظيفية (ملفات الأطفال، التقدم، الإنجازات، المحتوى المخصص، النسخ) في IndexedDB. لا يوجد backend.
- **شبكة اختيارية**: الاتصال الوحيد بالإنترنت هو صوت ElevenLabs عبر خادمنا `server/` (`src/integrations/elevenlabs/*`) عند قراءة قصة أو فتح المساعد الصوتي بموافقة ولي الأمر؛ المفتاح على الخادم فقط، وكل ما عداه يعمل offline. راجع `docs/ELEVENLABS_VOICE.md`.
- **حدود أمنية**: `index.html` يفرض CSP (`default-src 'self'`، `script-src 'self'`، `connect-src` يشمل نفس الأصل + HTTPS لخادم الصوت المنشور + localhost:8787 للتطوير). لا CDN ولا خطوط خارجية — خطوط Cairo وكل الأصول محلية.
- **حدود تصميم**: hex فقط في `src/styles/tokens.css`؛ المكوّنات تستهلك متغيرات CSS منطقية (`margin-inline`, `padding-block`, ...) لتعمل RTL/LTR.

---

## 2. الطبقات والمسارات

```mermaid
flowchart LR
  Shell["AppShell<br/>Welcome أول تشغيل فقط + TopBar + BottomNav (<1024px)<br/>قفل وقت الشاشة عبر MathChallenge"]
  Shell --> Dashboard["dashboard"]
  Shell --> Library["library"]
  Shell --> Favorites["favorites"]
  Shell --> Achievements["achievements"]
  Shell --> Stories["stories"]
  Shell --> Quizzes["quizzes"]
  Shell --> Games["games"]
  Shell --> Bobby["bobby (محلي)"]
  Shell --> Voice["voice (ElevenLabs)"]
  Shell --> Parent["parent (لوحة الأهل)"]
  Shell --> Content["content (مدير المحتوى)"]
  Shell --> Style["styleguide"]
  Library --> Reader["BookReader overlay<br/>fixed inset-0 · 100dvh"]
  Parent --> Gate["MathChallenge<br/>بوابة الأهل"]
  Reader --> Completion["Completion overlay<br/>dialog + focus trap + Esc"]
```

| مسار | الوحدة | ملاحظات تحميل/حالة |
|---|---|---|
| `welcome` (ليس مسارًا) | `features/welcome/WelcomeView` | يظهر أول تشغيل فقط (`showWelcome`)، ثم يُخبأ |
| `dashboard` | `features/dashboard/DashboardView` | بطاقات تنقّل + ملخص الطفل |
| `library` | `features/library/LibraryView` + `BookReader` | الكتب تُحمّل من `books-*.ts` كـ chunks منفصلة (~20–22 KB gzip لكل فئة) |
| `favorites` | `features/favorites/FavoritesView` | يقرأ `readingProgress.favorite` |
| `achievements` | `features/achievements/AchievementsView` | يقرأ النجوم والكتب المكتملة والشارات |
| `stories` / `quizzes` / `games` | `features/stories`, `quizzes`, `games` | محتوى تفاعلي محلي |
| `bobby` | `features/bobby/BobbyLocalView` | مساعد محلي بلا شبكة (ردود بحث/حساب) |
| `voice` | `features/voice-assistant/VoiceAssistantView` + `integrations/elevenlabs` | مساعد صوتي ElevenLabs عبر خادمنا؛ يظهر حالة الخدمة بوضوح بلا إنترنت/إعداد |
| `parent` | `features/parent/ParentDashboardView` | خلف بوابة `MathChallenge` دائمًا (`unlocked=false` عند كل دخول) |
| `content` | `features/content-manager/ContentManagerView` | إدارة المحتوى المحلي (كتب/قصص مخصصة) |
| `styleguide` | `features/styleguide/StyleguideView` | مرجع المكونات والـ tokens، يُفحص في a11y |

**التنقّل**: `TopBar` للديسكتوب (`≥1024px`) و`BottomNav` للموبايل (`<1024px`)، وكلاهما يحمل نفس التابات الأربعة (المكتبة/مفضلتي/إنجازاتي/لوحة الأهل) مع `aria-current="page"`، مع تبديل اللغة والصوت وبطاقة الطفل في الـ TopBar. خلال فتح القارئ أو شاشة الإكمال يُخفى التنقّل (`!readerOpen`) لمنع التداخل (التحقق من ذلك ضمن تدقيقات اللقطات الـ 70).

---

## 3. تدفّق البيانات — قراءة كتاب واكتساب النجوم

```mermaid
sequenceDiagram
  autonumber
  actor Child as الطفل
  participant UI as LibraryView / BookReader
  participant Store as useAppStore (Zustand)
  participant Rew as engines/rewards.ts
  participant Learn as engines/learning.ts
  participant DB as IndexedDB (Dexie)
  participant TTS as ElevenLabs via server/

  Child->>UI: اختيار كتاب من المكتبة
  UI->>Store: openStory / readerOpen=true
  UI->>DB: قراءة readingProgress(childId, bookId)
  UI-->>Child: عرض الصفحة (RTL/LTR حسب اللغة)
  Child->>UI: 🔊 "اقرأ لي"
  UI->>TTS: POST /api/tts {text, lang} (جملة جملة + cache)
  TTS-->>UI: onboundary (تظليل الكلمة) أو fallback جملة بعد 900ms
  Child->>UI: تقليب الصفحة (swipe / ← →)
  UI->>DB: saveProgress(pageIndex, favorite, completed)
  Child->>UI: "أنهيت الكتاب! 🎉" (آخر صفحة)
  UI->>Rew: awardPointsAndCheckAchievements(childId, 15, 'first_story')
  alt أول إكمال
    Rew->>DB: transaction: child.points += 15 + readingProgress.completed=true + achievements/streak
    Rew-->>UI: النجمة تُحسب (+15)
    UI-->>Child: overlay الإكمال: count-up + confetti + FLIP نجمة
  else إعادة قراءة
    Rew->>DB: لا نقاط (completed سابق)
    UI-->>Child: overlay بدون نجوم ("قريته قبل كده")
  end
  UI->>Learn: computeLearningSummary(child) (لوحة الأهل لاحقًا)
```

**قواعد محمية (لا تُعدَّل):** `rewards.ts` يمنح +15 مرة واحدة لكل كتاب عبر فحص `completed`؛ محتوى `books-*.ts` ثابت؛ `seed.ts` يزرع الكتب الأولية فقط عند اختلاف `SEED_VERSION` في `db.meta`. اختبار `tests/integration/seed-version-hash.test.ts` يفرض أن أي تغيير في الكتالوج يتبعه رفع `SEED_VERSION` وتحديث البصمة (`eef2aea3fe6b6401` حاليًا).

### 3.1 بوابة الأهل وقفل وقت الشاشة

```mermaid
sequenceDiagram
  autonumber
  actor Parent as ولي الأمر
  participant View as ParentDashboardView
  participant MC as MathChallenge
  participant DB as IndexedDB
  participant App as AppShell

  Parent->>View: تبويب "الأهل"
  View-->>Parent: "بوابة الأهل" + زر "فتح بوابة الأهل"
  Parent->>View: فتح البوابة
  View->>MC: gateOpen=true (سؤال جديد باللغة الحالية)
  Parent->>MC: إجابة (أرقام عربية-هندية أو غربية)
  alt إجابة صحيحة
    MC-->>View: onSolved → unlocked=true
    View->>DB: تحميل الأطفال + الإعدادات + learning summary
    View-->>Parent: لوحة تحكم ولي الأمر (ملفات، تقارير SVG، إعدادات، نسخ احتياطي)
  else إجابة خاطئة
    MC-->>Parent: role="alert" "الإجابة مش صح، جرّب السؤال الجديد." + سؤال جديد
  end

  Note over App: عند قفل وقت الشاشة اليومي
  App->>MC: unlockGateOpen=true (MathChallenge)
  Parent->>MC: حل السؤال
  MC-->>App: overrideScreenTimeForToday(activeChild.id) ثم إغلاق القفل
```

`MathChallenge` نفسه يُستخدم أيضًا لتأكيد حذف ملف الطفل (`تأكيد حذف ملف الطفل`) واستعادة النسخة (`تأكيد استعادة النسخة`). `deleteChildCompletely` ترفض حذف آخر طفل، وتحذف سجلات الطفل فقط داخل `db.transaction('rw', ...)` عبر 9 جداول.

---

## 4. نموذج البيانات (IndexedDB — Dexie v5)

`BobbyDatabase` في `src/database/db.ts`: اسم القاعدة `BobbySmartKidsDB`، إصدارها 3.

- **v1**: 13 جدولًا أساسيًا.
- **v2**: يضيف `learningSessions` وجدول نصوص المساعد (أصبح `voiceTranscripts` في v4/v5)، وفي `upgrade` يطبّع حقول `parentSettings` القديمة (`pinHash` غير PBKDF2 يُفرَّغ، `helplineNumber`).
- **v3**: يضيف `meta` (مفتاح/قيمة: `seedVersion`).

المحتوى القابل للتحديث لا يحتاج ترقية schema: `stories` و`quizzes` تحملان `contentVersion`، و`syncRemoteStories`/`syncRemoteQuizzes` تعملان upsert بالمعرّف عند وصول إصدار أحدث فقط، ولا تمسّان `readingProgress` أو `quizAttempts` أو حالة الأرشفة.

```mermaid
erDiagram
  CHILDREN ||--o{ READING_PROGRESS : childId
  CHILDREN ||--o{ QUIZ_ATTEMPTS : childId
  CHILDREN ||--o{ GAME_RESULTS : childId
  CHILDREN ||--o{ ACHIEVEMENTS : childId
  CHILDREN ||--o{ CONVERSATIONS : childId
  CHILDREN ||--o{ LEARNING_SESSIONS : childId
  CHILDREN ||--o{ VOICE_TRANSCRIPTS : childId
  CONVERSATIONS ||--o{ MESSAGES : conversationId
  STORIES ||--o{ QUIZZES : storyId
  QUIZZES ||--o{ QUIZ_ATTEMPTS : quizId

  CHILDREN {
    string id PK
    string name
    string ageGroup
    string avatar
    int points
    int level
    int streakDays
    string lastActiveDate
  }
  PARENT_SETTINGS {
    string id PK
    int dailyScreenTimeMinutes
    boolean voiceConsentGiven
        string helplineNumber
    string pinHash "قديم — لا تستخدمه الواجهة"
  }
  BOOKS {
    string id PK
    string ageGroup
    string titleAr
    string titleEn
    string category
  }
  STORIES {
    string id PK
    string ageGroup
    string titleAr
  }
  READING_PROGRESS {
    string id PK
    string childId FK
    string itemType
    string itemId
    int currentPageIndex
    boolean completed
    boolean favorite
  }
  QUIZZES {
    string id PK
    string storyId FK
    string ageGroup
  }
  QUIZ_ATTEMPTS {
    string id PK
    string childId FK
    string quizId FK
    int score
    int pointsAwarded
  }
  GAME_RESULTS {
    string id PK
    string childId FK
    string gameKey
    int score
  }
  ACHIEVEMENTS {
    string id PK
    string childId FK
    string achievementKey
  }
  CONVERSATIONS {
    string id PK
    string childId FK
    string mode
  }
  MESSAGES {
    string id PK
    string conversationId FK
    string role
    string text
  }
  LEARNING_SESSIONS {
    string id PK
    string childId FK
    string date
    int minutes
  }
  VOICE_TRANSCRIPTS {
    string id PK
    string childId FK
  }
  UPLOADED_FILES {
    string id PK
    string name
    string mimeType
    int size
  }
  BACKUPS {
    string id PK
    string format
    int createdAt
  }
  META {
    string key PK
    string value
  }
```

**حالة الواجهة (Zustand)** في `src/store/useAppStore.ts`: `route`, `lang`, `appTheme`, `showWelcome`, `readerMode`, `fontScale`, `soundMuted`, `autoRead`, `speechPrefs` (لكل لغة: `rate` فقط — صوت ElevenLabs واحد للغتين), `readerOpen`, `activeChild`, `parentSettings`, `selectedStoryId`, `selectedQuizId`.

**localStorage** (تفضيلات جهاز فقط، لا بيانات طفل): `bobby.appTheme`, `bobby.autoRead`, `bobby.speechPrefs`, `bobby-sound-muted` (داخل `utils/sound.ts`).

---

## 5. PWA و offline

```mermaid
flowchart LR
  Build["npm run build<br/>tsc -b → vite build → check-bundle"] --> Dist["dist/"]
  Build --> Inject["precacheAllAssetsPlugin<br/>(closeBundle)"]
  Inject --> SWFile["dist/sw.js<br/>PRECACHE_URLS = كل ملفات dist"]
  Build --> Preload["fontPreloadPlugin<br/>preload Cairo 700 (ar+lat) woff2"]
  Dist --> SWReg["registerServiceWorker()<br/>src/pwa/register.ts"]
  SWReg --> Install["install: cache.addAll(PRECACHE_URLS)<br/>بلا skipWaiting"]
  SWReg --> Fetch["fetch: navigate → network-first مع fallback index.html<br/>أصول same-origin → cache-first ثم network"]
  SWReg --> Update["تحديث منتظر → Toast 'تحديث'<br/>postMessage SKIP_WAITING → reload واحد"]
```

- التسجيل يتم في `App.tsx` عبر `registerServiceWorker(() => setUpdateReady(true))`؛ أي تحديث لا يُفعَّل إلا بضغط المستخدم على زر "تحديث" في Toast.
- `manifest.webmanifest`: `display: standalone`, `dir: rtl`, `lang: ar`, أيقونات 192/512 عادية + maskable، `start_url`/`scope` نسبية `./`.
- إثبات offline: `tests/e2e/offline.mjs` (9/9) يشمل إقلاع التطبيق، تحميل chunk القارئ، تقليب الصفحات، شاشة الإكمال، حفظ النجوم، وبقاءها بعد reload دون شبكة.

---

## 6. الحدود الخارجية والأمان

| الوحدة | الاتجاه | الضوابط |
|---|---|---|
| `src/integrations/elevenlabs/client.ts` | HTTPS إلى خادمنا `server/` فقط (`/api/tts`, `/api/assistant/*`) | موافقة ولي الأمر للمساعد؛ مفتاح ElevenLabs في `server/.env` على الخادم فقط ولا يصل للمتصفح |
| `src/integrations/elevenlabs/safety.ts` | محلي | فلتر 3 طبقات للإدخال/الإخراج مع تطبيع عربي ورقم نجدة قابل للتعديل؛ طبقة مساعدة لا ضمان كامل |
| `src/storage/file-storage.ts` | محلي | رفض `image/svg+xml` والتحقق من Magic Bytes وحدود الحجم (3MB صور / 5MB صوت) |
| `src/storage/backup.ts` | محلي | تصدير/استيراد JSON (وZIP مع media) مع تحقق Zod وتنفيذ داخل transaction ومنع تصدير مفاتيح API |
| CSP في `index.html` | المتصفح | `default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `media-src 'self' blob:`; `connect-src 'self' https: http://127.0.0.1:8787 http://localhost:8787` (https لخادم الصوت المنشور عند فصل الواجهة عنه); `object-src 'none'`; `base-uri 'self'` |

**بوابة الأهل ليست حدًا تشفيريًا**؛ هي حاجز استخدام للأطفال (سؤال حسابي متجدد). من يملك الجهاز والـ DevTools يستطيع تجاوز أي بوابة محلية — موثّق كذلك في الواجهة نفسها وفي `docs/SECURITY.md`.

---

## 7. خط البناء والجودة

```mermaid
flowchart LR
  T1["npm run typecheck<br/>tsc --noEmit"] --> B["npm run build<br/>tsc -b → vite → check-bundle"]
  T2["npm test<br/>Vitest 3.2.7 — 16 ملف / 52 اختبار"] --> Q["بوابة الجودة"]
  B --> Q
  T3["npm run check:contrast<br/>19 زوجًا مطلوبًا"] --> Q
  Q --> E2E["10 سكربتات E2E<br/>Playwright-core + /usr/bin/chromium"]
  Q --> LH["scripts/lighthouse.mjs"]
  Q --> SH["scripts/screenshots.mjs"]
```

- **تقسيم الحزمة**: `vendor` (react/react-dom/scheduler/zustand) منفصل عبر `manualChunks`؛ كل الأعراض الثقيلة `React.lazy`؛ الكتب ثلاث chunks بفئة عمرية. initial JS = 161.9 KB gzip (السقف 200 KB مفروض في `scripts/check-bundle.mjs` داخل `build`).
- **الخطوط**: Cairo محلية عبر `@font-face` في `src/styles/`، وتُ preload للوزن 700 فقط (عربي + لاتيني) عبر plugin.
- **التوثيق**: `docs/architecture.md` (هذا الملف)، `docs/decisions-log.md`، `docs/quality-report.md`، `docs/known-issues.md`، `docs/FINAL-REPORT.md`.

## 8. المحتوى الديناميكي والأدوات المساعدة

```mermaid
flowchart TD
  A["public/content/stories.json"] -->|syncRemoteStories| DB[("IndexedDB<br/>stories · quizzes")]
  B["public/content/quizzes.json"] -->|syncRemoteQuizzes| DB
  C["public/content/dictionary.ar.json<br/>dictionary.en.json"] -->|lazy fetch عند أول ضغطة مطوّلة| R["BookReader"]
  DB --> UI["المكتبة · القصة · الاختبار · لوحة الأهل"]
  S["learningSessions · quizAttempts · readingProgress"] --> W["buildWeeklyReport (دالة نقية)"]
  S --> G["Daily goal ring (localDayKey + computeStreak)"]
  W --> P["لوحة الأهل: تقرير أسبوعي + طباعة A4"]
```

- **الأيام المحلية**: `src/utils/localDate.ts` (`localDayKey`, `addDays`, `computeStreak`, `dailyGoalProgress`) هو المصدر الوحيد لحدود اليوم — منتصف الليل المحلي لا UTC. يستخدمه `screen-time.ts` ولوحة الأهل والداشبورد.
- **التقارير**: `src/features/parent/weeklyReport.ts` دالة نقية تُختبر بلا متصفح.
- **الشهادة والتقرير**: يُرسمان عبر `createPortal` إلى `<body>` ويظهران فقط في `@media print` (صفحة A4 واحدة).
- **الاختصارات**: `App.tsx` يقرأ `#library/#games/#voice/...` عند الإقلاع، والـ manifest يشير إليها، و`scripts/check-manifest.mjs` يتحقق من الروابط والملفات والمقاسات.
- **CI**: `.github/workflows/ci.yml` (typecheck → test → contrast → build → Chromium → كل E2E) مستقل عن workflow النشر.
