# Demo Guide — Graduation Presentation Script

Environment: `docker compose up --build -d`, then `docker compose exec api node dist-seed/seed.js`.
Web: http://localhost:3000 · Swagger: http://localhost:4000/api/docs ·
Health: http://localhost:4000/api/v1/health (note `ai.isMock: true` unless a real key is set —
say this out loud; it demonstrates the honesty-by-design rule).

Seeded demo accounts (from `.env`): parent `parent@bobby.local / Parent123!`,
admin `admin@bobby.local / Admin123!`, demo child **ليان** (age derived from DOB).

## 10-minute flow

1. **Problem → prototype lineage (1 min).** Open `prototype/index.html`: the original single-file
   Arabic prototype (owl, lion-and-mouse story, one quiz, keyword chat). Point at the preserved
   palette/identity; state what was rebuilt (auth, DB, server scoring, real AI path, moderation).
2. **Parent journey (2 min).** Register a fresh parent account live (or log in with the demo
   parent). Create a child profile (name, DOB → watch derived age/level fields). Open Parent
   Dashboard: profiles, limits, progress entry points.
3. **Child journey (3 min).** Select the child → child home tiles. Read «الأسد والفأر الصغير»
   (advance parts, listen with TTS, finish → XP toast). Open a quiz, answer, submit → server
   score + explanations + XP. Play one game (memory: memorize phase then match; or math:
   answer 5 questions).
4. **Bobby AI + safety (2 min).** Chat: ask “أريد قصة” then a learning question. Then type a
   fake phone number → Bobby refuses to repeat it and teaches privacy (moderation live).
   Mention the mock-dev label if no API key is configured, and show `GET /ai/provider`.
5. **Parent analytics (1 min).** Back in parent view: progress page shows the story completion,
   quiz attempt, XP/level, topic stats — all from DB rows just created. Rewards page shows badges.
6. **Admin + engineering (1 min).** Log in as admin: totals, AI usage (mock flagged), moderation
   log (your PII event, hash-only), audit log, publish a new story from the form. Finish at
   Swagger (`/api/docs`) and `docs/IMPLEMENTATION_STATUS.md` test evidence.

## Talking points if asked hard questions

- **“Is the AI real?”** — The integration is real code against an OpenAI-compatible API; without
  a key the system deliberately uses a labelled mock and says so in the API, DB, health endpoint,
  and UI. Set `AI_PROVIDER=openai` + key to go live (checklist in `docs/AI_INTEGRATION.md`).
- **“Can children cheat scores?”** — No: correct answers never leave the server; XP is granted
  transactionally with a unique ledger constraint.
- **“Can one family see another’s child?”** — Ownership is checked in services on every path;
  an e2e test proves cross-family access returns 404 and child tokens get 403 on parent routes.
- **“What remains for production?”** — Cookie sessions + email verification, retention jobs,
  legal/COPPA program with counsel, pentest, backups/observability (honest list in
  `docs/SECURITY.md` / `docs/CHILD_SAFETY.md`).
