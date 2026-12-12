# Local Database — IndexedDB & Dexie.js

يعتمد التطبيق على **IndexedDB** عبر **Dexie.js** (`BobbySmartKidsDB`, version 1) بدون أي خادم قاعدة بيانات.

## الجداول (Object Stores)
- `children`: ملفات الأطفال (النقاط، المستوى، السلسلة، الفئة العمرية، مستوى القراءة).
- `parentSettings`: إعدادات ولي الأمر (رمز PIN، حد الشاشة، موافقة Gemini، الموديل).
- `stories` و`books` و`quizzes`: المحتوى التعليمي المحلي والمخصص.
- `readingProgress`: موضع القراءة وحالة الإتمام والمفضلة.
- `quizAttempts` و`gameResults` و`achievements`: نتائج الاختبارات والألعاب والإنجازات (تُحدّث عبر `db.transaction('rw', ...)`).
- `conversations` و`messages`: سجل محادثات بوبي المحلية.
- `uploadedFiles` و`backups`: الملفات المحلية وسجل النسخ الاحتياطي.
