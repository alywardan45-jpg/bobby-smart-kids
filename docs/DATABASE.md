# Local Database — IndexedDB & Dexie.js

يعتمد التطبيق على **IndexedDB** عبر **Dexie.js** (`BobbySmartKidsDB`, الإصدار الحالي **v3**) بدون أي خادم قاعدة بيانات.

## الترقيات
- **v1**: 13 جدولًا أساسيًا (أدناه).
- **v2**: إضافة `learningSessions` وجدول نصوص المساعد الصوتي (أصبح `voiceTranscripts` في v4/v5)، مع `upgrade` يطبّع حقول `parentSettings` القديمة (`pinHash` غير PBKDF2 يُفرَّغ، `pinFailedAttempts`/`pinLockedUntil` إلى 0، `helplineNumber: '16000'`). الترقية لا تمسح تقدم الطفل أو قراءاته.
- **v3**: إضافة `meta` لتخزين `seedVersion` (حارس كتالوج الكتب: `SEED_VERSION=1`، البصمة `eef2aea3fe6b6401`).

## الجداول (Object Stores)
- `children`: ملفات الأطفال (النقاط، المستوى، السلسلة، الفئة العمرية، مستوى القراءة، الأفاتار).
- `parentSettings`: إعدادات ولي الأمر (حد الشاشة اليومي، موافقة المساعد الصوتي، مدة الجلسة، رقم النجدة، وحقول PIN قديمة غير مستخدمة في الواجهة).
- `stories` و`books` و`quizzes`: المحتوى التعليمي المحلي والمخصص (كتب `books-*.ts` تزرع عند أول تشغيل/تغيّر `SEED_VERSION`).
- `readingProgress`: موضع القراءة وحالة الإتمام والمفضلة لكل طفل.
- `quizAttempts` و`gameResults` و`achievements`: نتائج الاختبارات والألعاب والإنجازات (تُحدّث عبر `db.transaction('rw', ...)`).
- `conversations` و`messages`: سجل محادثات بوبي المحلية.
- `learningSessions`: جلسات التعلم اليومية (دقائق وقت الشاشة).
- `voiceTranscripts`: نصوص جلسات المساعد الصوتي (محلية، قابلة للتصدير ضمن النسخة).
- `uploadedFiles` و`backups`: الملفات المحلية وسجل النسخ الاحتياطي.
- `meta`: قيم مفتاح/قيمة صغيرة (إصدار الـ seed).

## مسار الحذف
`deleteChildCompletely(childId)` يحذف في transaction واحدة كل ما يخص الطفل: `children`, `readingProgress`, `achievements`, `quizAttempts`, `gameResults`, `learningSessions`, `conversations`, `messages` (عبر معرفات محادثات الطفل), `voiceTranscripts` — ويرفض حذف آخر طفل.
