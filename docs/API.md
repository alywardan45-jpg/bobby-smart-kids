# API Reference

Base: `/api/v1` · Swagger UI: `/api/docs` · Auth: `Authorization: Bearer <accessToken>` (except public routes).
Errors follow NestJS defaults: `{ statusCode, message, error }` with proper HTTP codes
(400 validation, 401 unauthenticated, 403 role/ownership, 404, 409 conflict, 429 quota, 502 AI provider).

## Roles

- **PARENT** — registered account owner.
- **CHILD** — child-scoped token issued by `POST /children/:id/select` (parent only). Bound to one `childId`.
- **ADMIN** — seeded/admin-created account.

## Auth — `/auth`

| Method & path | Role | Description |
|---|---|---|
| `POST /auth/register` | public | Create parent account (+consent). Returns tokens. 409 if email exists. |
| `POST /auth/login` | public | Login; progressive lockout after `LOGIN_MAX_FAILED_ATTEMPTS`. Returns tokens. |
| `POST /auth/refresh` | public (refresh token in body) | Rotates refresh token (old one revoked), returns new pair. |
| `POST /auth/logout` | any authed | Revokes the supplied refresh token. |
| `GET /auth/me` | any authed | Current user (+parent profile). |

## Parents & notifications — `/parents`, `/notifications`

| `GET/PATCH /parents/me` | PARENT | Read/update display name, locale, timezone. |
| `POST /parents/me/request-deletion` | PARENT | Suspends account, revokes sessions, audit-logs the request. |
| `GET /notifications` · `POST /notifications/:id/read` | PARENT | Achievement notifications. |

## Children — `/children`

| `POST /children` | PARENT | Create profile (DOB → validated age 2–14, level, interests, daily limit). Records AI consent. |
| `GET /children` · `GET /children/:id` | PARENT (own only) | List/get own children (with derived `age`). |
| `PATCH /children/:id` | PARENT (own) | Update profile. |
| `DELETE /children/:id` | PARENT (own) | Soft-delete (status PENDING_DELETION). |
| `POST /children/:id/select` | PARENT (own) | Issues child-scoped token bundle + child summary. |

## Content — `/stories`, `/books`, `/favorites`, `/reading`

List endpoints accept `page`, `limit` (≤100), `q`, `category`, `language` (`ar|en`), `age`, `childId`.
With a child token (or `childId`), results are filtered to the child’s age band. Lists return
`{ items, total, page, limit, totalPages }`; story lists omit paragraph bodies (details include them).

| `GET /stories` · `GET /stories/:id?childId=` | PARENT/CHILD/ADMIN | Browse/search; detail includes parts + saved progress. |
| `GET /books` · `GET /books/:id` | same | Book catalog search/filter. |
| `POST /favorites` | PARENT/CHILD (own child) | Toggle favorite `{childId, storyId?|bookId?}` → `{favorited}`. |
| `GET /favorites/:childId` | own child | Favorites with story/book records. |
| `POST /reading/progress` | own child | Upsert progress; at 100% on a story awards 15 XP once + checks achievements. |
| `GET /reading/history/:childId` | own child | Recent reading progress with titles. |

## Quizzes — `/quizzes`

| `GET /quizzes` | PARENT/CHILD | Catalog (question counts only, age-filtered). |
| `GET /quizzes/:id?childId=` | PARENT/CHILD | Playable quiz — **correct answers are never included**. |
| `POST /quizzes/:id/submit` | own child | `{childId, answers:[{questionId,selectedIndex}], timeSeconds?}` → server-computed `{score, correctCount, totalCount, xpEarned, results[]}` (results reveal correctIndex/explanation only after submit). |
| `GET /quizzes/history/:childId` | own child | Past attempts. |

## Games — `/games`

| `GET /games` | PARENT/CHILD | Catalog of the 3 games. |
| `POST /games/sessions` | own child | Start session `{childId, gameKey, difficulty 1–3}` → `{sessionId, challenge}`. Math answers and word solution stay server-side. |
| `POST /games/sessions/:id/complete` | own child | Submit result (`answers[]` for math, `formedWord` for word-builder, `pairsFound`+`moves` for memory) → server-validated `{score, correct, xpEarned}`. Double-completion rejected. |
| `GET /games/history/:childId` | own child | Completed sessions. |

## AI — `/ai` (all via NestJS; keys never leave the server)

| `GET /ai/provider` | PARENT/CHILD | Active provider info incl. explicit `isMock` flag. |
| `POST /ai/chat` | own child | `{childId, conversationId?, message, language?, mode?}` → `{conversationId, reply, isMock, moderated?, intent, emotion?, actions[], suggestions[], remembered}`. Modes: `auto` (default — Bobby detects the intent), companion/storyteller/reading-teacher/learning-assistant/quiz-master. Input/output moderated; daily per-child quota (429); blocked when parent disabled AI or daily limit reached (403). |
| `POST /ai/chat/stream` | own child | SSE streaming variant: `data: {"delta":...}` chunks then final `{"done":true,...,intent,actions,suggestions,remembered}`. Same gates/moderation/persistence. |
| `GET /ai/assistant/suggestions?childId=&language=` | own child | Personalized starter chips (interests + weakest skill) for the assistant UI. |
| `GET /ai/assistant/context?childId=&language=` | own child | What Bobby currently knows: age/levels/XP, interests, completed stories, last quiz score, weakest skill. |
| `GET /ai/conversations?childId=` | own child | Conversation history (web/mobile restore the latest one and continue it). |
| `POST /ai/stories/generate` | own child | Age-aware story generation; JSON-schema-validated; saved as DRAFT story. |
| `GET /ai/recommendations?childId=&language=` | own child | DB-matched book recommendations with reasons (age/level/interests). |
| `POST /ai/quizzes/generate` | own child | Generates + validates + persists a playable quiz. |

## Learning, rewards, dashboard

| `POST /learning/activity` | PARENT/CHILD (own) | Log a learning activity. |
| `GET /rewards/:childId` | own child | XP, level, next-level threshold, daily streak, skills, achievements (earned/locked), recent XP ledger. |
| `GET /rewards/leaderboard` | PARENT/ADMIN | Top children by XP — first name only (no ids/emails). |
| `GET /parents/me/export` | PARENT | JSON export of own family data. |
| `POST /parents/me/consent` | PARENT | Grant/revoke consent (revoking AI consent disables child AI). |
| `GET/PATCH /parent/settings` | PARENT | Parental screen-time/report defaults. |
| `PATCH /parent/controls/:childId` | PARENT (own) | Per-child daily limit, AI toggle, blocked categories. |
| `POST /feedback` | PARENT/CHILD | Submit feedback (staff review in admin). |
| `GET /auth/sessions` · `DELETE /auth/sessions/:id` | any authed | List/revoke own device sessions. |
| `POST /auth/device-token` | any authed | Register Expo push token. |
| `POST /uploads/presign` · `GET /uploads` · `GET /uploads/download-url` | staff | S3/MinIO presigned uploads (≤10 MB, image/audio/video/PDF). |
| `GET /admin/metrics` | ADMIN/SUPER_ADMIN | Request/error/AI-call counters + top routes. |
| `GET /admin/feedback` | ADMIN/SUPER_ADMIN/MODERATOR | Feedback inbox. |
| Admin content writes | ADMIN/SUPER_ADMIN/CONTENT_MANAGER | Story/book create-edit-delete (staff RBAC). |
| `GET /learning/progress/:childId` | own child | Same parent-overview payload (child-facing progress). |
| `GET /dashboard/parent/:childId` | own child | Aggregates: completions, quiz topic stats, strengths/improvements, 7-day activity, reading history, rewards. |

## Admin — `/admin` (ADMIN only)

`GET /admin/dashboard` · `GET /admin/users` · `PATCH /admin/users/:id/status` ·
`GET/POST/PATCH/DELETE /admin/stories[/:id]` · `GET/POST/PATCH/DELETE /admin/books[/:id]` ·
`GET /admin/moderation` · `GET /admin/ai-usage` · `GET /admin/audit-logs` · `GET/POST /admin/settings`.
All mutations audit-logged. Deletes are soft (status ARCHIVED + deletedAt).

## Health

`GET /health` (public) → `{ status, database, ai: {provider, model, isMock}, timestamp }`.

## Pagination & filtering conventions

`page` (default 1), `limit` (default 20, max 100). List responses share the paged envelope above.
