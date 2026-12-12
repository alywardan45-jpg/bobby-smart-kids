# Use Cases — Bobby Smart Kids Ecosystem

Actors: **Parent** (account holder), **Child** (via parent-issued child session), **Admin**, **AI Provider** (external system).

## UC-01 Parent onboarding
- **Pre:** none. **Flow:** Parent registers (email, password, name, AI-consent checkbox) → account + parent profile + consent records created → tokens issued → lands on Parent Dashboard. Alternate: duplicate email → 409 with message; weak password → 400 validation.

## UC-02 Child profile management
- **Pre:** parent logged in. **Flow:** Parent submits child display name, DOB, language, interests, daily limit → server validates age (2–14), stores profile, records parental-consent-for-AI → profile appears in dashboard. Alternate: invalid DOB → 400; editing/deleting only affects own children (others → 404).

## UC-03 Child session (profile selection)
- **Flow:** Parent taps a child → API issues child-scoped token (role CHILD, one childId) → child home screen with stories/books/chat/quizzes/games/rewards tiles. Alternate: child token used on parent endpoints → 403.

## UC-04 Read a story
- **Flow:** Child opens library (age-filtered from DB) → opens story → reads parts, listens via device speech → advances pages (progress saved at each step) → at 100% server awards XP once and may grant achievements; moral shown. Alternate: mid-story exit resumes at saved part.

## UC-05 Chat with Bobby (AI)
- **Pre:** parental AI consent recorded; daily quota not exhausted. **Flow:** Child asks question → input moderation (PII/danger/injection checks) → conversation persisted → provider called with age-aware system prompt → output re-moderated → reply shown (mock replies labelled). Alternates: PII → safe privacy reply, no model call; quota → 429 message; provider down → 502 friendly error.

## UC-06 Take a quiz
- **Flow:** Child picks quiz → playable questions arrive **without** correct answers → answers submitted → server scores, persists attempt+answers+activity, awards XP, returns per-question explanations. Alternate: incomplete answers → validation error.

## UC-07 Play an educational game
- **Flow:** Child starts a session (game + difficulty) → server generates challenge (math questions / word letters / memory deck; solutions held server-side) → child plays → completion submitted → server validates and scores, awards XP. Alternate: submitting a wrong word/answers scores low but completes; double-complete → 400.

## UC-08 Parent progress review
- **Flow:** Parent opens dashboard/progress → sees per-child XP/level, completed stories, quiz topic strengths/improvements, 7-day activity, reading history — all aggregated from DB rows created by the child's actions.

## UC-09 Admin content & oversight
- **Pre:** ADMIN login. **Flow:** Admin publishes/edits stories & books, enables/disables users, reviews moderation events + AI usage + audit logs, adjusts settings. All actions audit-logged. Alternate: non-admin tokens → 403 everywhere under `/admin`.

## UC-10 Family data deletion request
- **Flow:** Parent requests deletion in settings → account suspended, all refresh tokens revoked, audit-logged for verified administrator completion.
