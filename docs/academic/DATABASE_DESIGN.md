# Database Design — Bobby Smart Kids

Full schema reference: `docs/DATABASE.md`. This document gives the ERD and rationale for the defense.

## Entity-relationship summary (Mermaid)

```mermaid
erDiagram
  User ||--o| ParentProfile : has
  User ||--o{ ChildProfile : owns
  User ||--o{ RefreshToken : holds
  User ||--o{ Notification : receives
  User ||--o{ AuditLog : acts_in
  ChildProfile ||--o{ ConsentRecord : consents
  ChildProfile ||--o{ Favorite : marks
  ChildProfile ||--o{ ReadingProgress : tracks
  ChildProfile ||--o{ QuizAttempt : attempts
  ChildProfile ||--o{ GameSession : plays
  ChildProfile ||--o{ LearningActivity : generates
  ChildProfile ||--o{ Reward : earns
  ChildProfile ||--o{ ChildAchievement : unlocks
  ChildProfile ||--o{ AIConversation : chats_in
  ChildProfile ||--o{ ModerationEvent : flagged_in
  Story ||--o{ Favorite : favorited_in
  Story ||--o{ ReadingProgress : read_in
  Book ||--o{ Favorite : favorited_in
  Book ||--o{ ReadingProgress : read_in
  Quiz ||--o{ Question : contains
  Quiz ||--o{ QuizAttempt : attempted_as
  QuizAttempt ||--o{ QuizAnswer : records
  Question ||--o{ QuizAnswer : answered_as
  Game ||--o{ GameSession : played_as
  Achievement ||--o{ ChildAchievement : granted_as
  AIConversation ||--o{ AIMessage : contains
  AIConversation ||--o{ AIUsage : billed_as
```

## Normalization & constraints

- Third-normal-form style core: users/parents/children separated; content (stories/books/quizzes) independent of learners; attempts/sessions/activity/rewards as fact tables referencing them.
- **Uniqueness where the domain demands it:** user email; refresh-token hash; favorite (child, story/book); reading progress (child, story/book); child-achievement pair; **reward ledger (child, sourceType, sourceId)** — the idempotency key that makes double-claims impossible at the DB level.
- **Indexes:** ownership paths (`parentUserId`, `childId`), catalog filters (`status+language`, `category`, `title`), time-ordered feeds (`createdAt` on attempts/sessions/activities/audit/moderation), token expiry.
- **Soft deletion** (`deletedAt` + status) for users, children, stories, books, quizzes so history/references survive content retirement.
- **JSON columns** only where shape is genuinely variable: story parts, quiz options, game challenges/results, restrictions/metadata/settings. Everything queried relationally stays in columns/tables.
- **No secrets at rest:** bcrypt password hashes; SHA-256 refresh-token hashes; moderation logs store a hash prefix of flagged text.

## Integrity rules enforced in the DB + services

Foreign keys with cascade from parent→child→learning rows; set-null from AIUsage→conversation
(usage history survives conversation cleanup). Services additionally enforce ownership
(parent owns child), role guards, and state rules (completed sessions immutable, attempts immutable).
