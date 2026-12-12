# Database (PostgreSQL + Prisma)

Schema: `apps/api/prisma/schema.prisma` · Migration: `prisma/migrations/*_init` · Seed: `prisma/seed.ts`.

## Models

| Model | Purpose / notable constraints |
|---|---|
| `User` | Parent or admin login. `email` unique, `passwordHash` (bcrypt), role, status, failed-login counter + `lockedUntil`. Soft-delete via `deletedAt`. |
| `ParentProfile` | 1:1 with parent user: locale (default `ar`), timezone (default `Africa/Cairo`). |
| `ChildProfile` | Belongs to a parent user. DOB (age derived, never stored stale), language, avatar emoji, reading/learning levels 1–5, interests/subjects (text[]), daily usage limit, restrictions JSON, status, cached `xpPoints`/`level`. Indexes on parent + status. |
| `RefreshToken` | **Hashed only** (`tokenHash` unique, SHA-256 of the refresh JWT). Revocation via `revokedAt`; rotation revokes the predecessor. |
| `ConsentRecord` | Parental consent grants per child/type (AI use, data processing) with timestamps. |
| `Story` | Title/description/cover/language/age range/reading level/category, `content` JSON = ordered parts `[{heading,text}]`, moral, minutes, status DRAFT/PUBLISHED/ARCHIVED, soft-delete. |
| `Book` | Bibliographic record (title/author/description/cover/category/age/level/language/status); no story text is stored for books — previews come from the catalog record. |
| `Favorite` | Child ↔ story/book, unique per pair. |
| `ReadingProgress` | Child ↔ story/book, unique per pair, percent + part index + completed flag/timestamp. |
| `Quiz` / `Question` | Quiz (topic, language, ages, difficulty, status); Question `options` JSON `string[]`, `correctIndex`, explanation, order. |
| `QuizAttempt` / `QuizAnswer` | Persisted attempts; score/correctCount/total computed **on the server** at submit. |
| `Game` / `GameSession` | Game catalog keyed by `memory-match` / `word-builder` / `math-challenge`. Session stores the server-generated `challenge` JSON (correct answers live here, never sent to the client), result JSON, completion time. |
| `LearningActivity` | Append-only activity log (type, duration, metadata) feeding dashboards. |
| `Reward` | XP ledger. Unique `(childId, sourceType, sourceId)` = idempotent awards. Optional links to quiz attempt / game session. |
| `Achievement` / `ChildAchievement` | Achievement definitions (bilingual) and per-child grants (unique pair). |
| `AIConversation` / `AIMessage` | Chat history per child; messages carry `isMock` flags. |
| `AIUsage` | Per-call accounting: provider, model, isMock, token counts, capability (chat/story/quiz). Powers daily quotas. |
| `ModerationEvent` | Category/severity/action with a **hash of the flagged text only** — raw child text is not stored here. |
| `Notification` | Parent notifications (achievements, etc.), read flag. |
| `AuditLog` | Actor/action/entity/metadata for admin and security-relevant events. |
| `SystemSetting` | Key/value JSON settings (seeded with the AI daily limit). |
| `Family` / `ParentalSettings` | Family record per parent; parent-level screen-time/report defaults. |
| `StoryChapter` / `StoryPage` | Relational story structure (unique order per story/chapter), created transactionally from story parts (admin create + seed). |
| `Skill` / `ChildSkillProgress` | Reading/math/vocabulary/science skills; per-child attempts/correct/scorePercent updated on quiz submits. |
| `LearningPath` / `LearningLesson` | Curated sequences linking stories/quizzes/games by age band. |
| `Feedback` | Parent/child feedback reports reviewed by staff. |
| `DeviceToken` | Expo push tokens per user. |
| `UploadedFile` | Object-storage uploads metadata (key/mime/size/purpose). |

Question types: `Question.type` ∈ SINGLE_CHOICE, TRUE_FALSE, FILL_BLANK, IMAGE_CHOICE,
AUDIO_CHOICE, DRAG_DROP (with `mediaUrl`/`mediaEmoji`/`acceptedAnswers`); `QuizAnswer.selectedText`
stores free-text (fill-blank) or JSON order (drag-drop). Daily streaks are computed from
`LearningActivity` dates (no separate table needed).

All primary keys are UUIDs; timestamps standard (`createdAt`/`updatedAt`); FKs use cascade
deletes from parents/children, set-null where history should survive (AI usage → conversation).

## Transactions

Used for: registration (+profile+consent+audit), child creation (+consent), reading-progress
completion rewards, quiz submit (attempt+answers+activity), game completion
(session+activity), XP award (+level), token rotation, deletion request.

## Migrations & seed

```bash
cd apps/api
npx prisma migrate dev --name <change>   # create + apply (local)
npx prisma migrate deploy                # apply in Docker/production (container CMD does this)
npm run prisma:seed                      # demo admin/parent/child, stories, books, quizzes, games, achievements
```

Seed content is original writing for this project (fable retellings in our own words, original
Bobby stories, catalog-style book records) — no copyrighted texts.

## Privacy notes

No passwords or raw refresh tokens are stored. Moderation logs store hashes, not raw flagged
child input. `dateOfBirth` is required to derive age-appropriate content; it is never exposed
to other families (ownership-checked on every query path).
