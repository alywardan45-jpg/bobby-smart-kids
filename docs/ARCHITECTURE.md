# Architecture — Bobby Smart Kids

تم نقل المرجع المعماري الكامل والمحدّث (مخططات Mermaid: الصورة الكبيرة، المسارات، تدفق القراءة والنجوم، بوابة الأهل، نموذج البيانات ER، PWA، حدود الأمان، خط البناء) إلى:

➡️ **[`docs/architecture.md`](./architecture.md)**

ملخص سريع: React 19 + TypeScript strict + Vite 6 + Zustand 5 + Dexie 4 (IndexedDB v5) + PWA يدوي (SW + manifest) + صوت ElevenLabs عبر خادم `server/` (المفتاح في `server/.env` فقط) لقراءة القصص والمساعد الصوتي؛ باقي التطبيق أوفلاين بلا تتبع. راجع `docs/ELEVENLABS_VOICE.md`.
