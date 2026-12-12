# Feature Mapping — Prototype → Bobby Smart Kids Ecosystem

| Prototype element (source) | New implementation | Backend / data |
|---|---|---|
| `home` card, 6 action buttons | Child Home Dashboard (`/child`) + Landing (`/`) menu of real destinations | ChildProfile, LearningActivity |
| Owl emoji + flaticon image | Inline SVG mascot component (web) + emoji fallback (mobile); no hotlinked images | — (local asset/component) |
| `story` "الأسد والفأر" 3 parts | Stories library + Interactive Reader; seeded original fable retellings incl. lion-and-mouse | `Story` rows, `ReadingProgress` |
| `playSound(n)` Google TTS | Browser/native `speechSynthesis` reading the current story part/question text | Client-side only; no third-party TTS calls |
| `quiz` card, 1 question, `check()` | Quiz Center: multiple-choice, server-scored attempts | `Quiz`, `Question`, `QuizAttempt`, `QuizAnswer` |
| `book` age bands, `suggest(age)` | Books library (search/filter by age/level/language/category) + AI/DB recommendations explained | `Book`, recommendation service queries DB |
| `chatPage`, `talk()` keyword bot | Bobby AI Chat via NestJS AI service (OpenAI-compatible provider or explicitly-labelled dev mock) | `AIConversation`, `AIMessage`, `AIUsage`, `ModerationEvent` |
| `about` "من هو بوبي؟" | Landing "About Bobby" section + in-app help | Static copy (ar/en) |
| Card show/hide `show(id)` | Real client routing (Next.js App Router; Expo screens), guarded by session | Auth tokens |
| Palette (#FFF7ED/#FF8A00/#7C3AED…) | Design tokens in Tailwind config + RN theme constants | — |
| `alert('اختر عمرك أولا')` etc. | Inline validation + toast/error states in forms | DTO validation errors |
| (absent) registration/login | Parent registration/login, JWT access + rotating refresh (hashed), lockout | `User`, `RefreshToken` |
| (absent) child concept | Child profiles w/ DOB→age, level, interests, usage limit; profile selection issues child-scoped token | `ChildProfile`, `ConsentRecord` |
| (absent) games | Memory Match, Word Builder, Math Challenge — playable, server-scored sessions | `Game`, `GameSession` |
| (absent) rewards | XP/levels/achievements, server-authoritative awards on quiz/game/reading completion | `Reward`, `Achievement`, `ChildAchievement` |
| (absent) parent view | Parent dashboard: real aggregated progress, reading history, quiz/game activity, usage | `/api/v1/dashboard/parent/:childId` |
| (absent) admin | Admin dashboard: users, content CRUD, moderation log, AI usage, audit | `/api/v1/admin/*` (ADMIN role guard) |
