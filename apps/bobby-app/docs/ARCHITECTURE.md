# Architecture — Bobby Smart Kids (Offline-First)

## الطبقات المعمارية
1. **Presentation Layer**: React 19 + Tailwind CSS (`src/app/`, `src/features/`).
2. **State Management**: Zustand (`src/store/useAppStore.ts`).
3. **Application Engines**: محرك المكافآت والاختبارات (`src/engines/rewards.ts`) ومساعد بوبي المحلي (`src/features/bobby/local-assistant.ts`).
4. **Data Layer**: IndexedDB عبر Dexie.js (`src/database/db.ts`, `src/database/seed.ts`) والنسخ الاحتياطي (`src/storage/backup.ts`).
5. **External Integration Boundary**: وحدة `src/integrations/gemini-live/client.ts` هي الوحدة الوحيدة التي تتصل بالإنترنت (عند تشغيل المستخدم لها صراحةً).
