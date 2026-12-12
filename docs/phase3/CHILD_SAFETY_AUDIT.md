# Child Safety & Privacy Audit — Bobby Smart Kids (Phase 3)

## Verified controls (server-enforced, tested)
- **Consent:** AI consent recorded at registration/child creation; revocation (`POST /parents/me/consent` granted=false) disables AI for all owned children immediately (e2e-verified 403 on chat). Per-child `aiChatAllowed` toggle enforced in chat/stream/generate paths.
- **Age appropriateness:** content lists and direct fetches enforce the child's real age band (client `?age=` cannot widen it); quizzes enforce age on fetch and submit; reading progress and favorites reject age-out/blocked-category items.
- **Parental restrictions:** blocked categories filtered from story/book lists, favorites, recommendations; daily screen-time limit checked before AI/games/quiz submits from server-side activity sums.
- **AI data minimization:** provider receives age, levels, interests/subjects + catalog titles only — no names/emails/contacts/DOB. Input moderation blocks PII/danger/injection/profanity before any provider call (expanded home/school/address patterns in Phase 3); output moderation (including buffered streaming) replaces flagged text; danger disclosures get a trusted-adult/emergency safe response without diagnostic claims or secrecy promises.
- **No social surface:** no public chat, DMs, or child-to-child features exist.
- **Isolation:** child tokens scoped to one childId; parent ownership checked per query; cross-child access returns 403/404 (e2e). Leaderboard (names/XP) restricted to admins after Phase 3 fix.
- **Export/deletion:** parent data export (JSON) works; deletion request suspends account, revokes all sessions, blocks re-login (`PENDING_DELETION`), and is audit-logged; web deletion flow now also calls server logout. Admin completion of verified deletion remains an operational procedure (documented).
- **Sessions/devices:** list/revoke own sessions; mobile logout revokes server-side; tokens in SecureStore on mobile, HttpOnly cookies on web.

## Residual risks / honest limits
- Pattern-based PII detection cannot catch arbitrary names/free-text addresses; defense-in-depth (prompt rules + output moderation + minimal context) reduces but does not eliminate exposure to the configured provider. Choose a provider/DPA with zero-retention for child data before launch.
- `AIUsage` reservation rows (`capability=reserved`) are deleted on failure; aborted streams may leave finalised usage — quota counts rows, deletions on error keep counts honest.
- Client-reported durations are capped/whitelisted but still client-influenced telemetry; server-generated activity (quiz/game/reading) is authoritative.

## Legal/compliance (separate from engineering)
No COPPA/GDPR-K/local-law compliance is claimed. Before any public launch serving children: qualified legal review, verifiable parental-consent method, published privacy policy + terms, retention schedule + purge jobs, processor DPAs (especially the AI provider), and regional requirements (e.g., Egypt PDPL 151/2020 given the Africa/Cairo default). Engineering hooks (consent records, export, deletion, minimization) exist to support that program.
