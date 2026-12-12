# Bobby AI System

## Architecture

```
Web/Mobile ──▶ NestJS AiModule ──▶ AiController (thin: HTTP/SSE only)
                                      ├─ AiService (chat pipeline: gates → moderation → prepareTurn → quota → local/provider → persist)
                                      ├─ AssistantService (separated assistant brain)
                                      │    ├─ systemPromptFor (age bands + dialect + intent guidance)
                                      │    ├─ localReply (deterministic fast-paths, no provider cost)
                                      │    ├─ applyMemories (likes/dislikes → child profile)
                                      │    └─ buildActions / buildSuggestions / startersFor / contextFor
                                      ├─ AiToolsService (grounded, child-scoped DB tools + assistantCandidates)
                                      ├─ agentPrompt(mode) (specialized system prompts)
                                      ├─ ModerationService (input before, output after)
                                      ├─ ChildrenService (aiChatAllowed + daily-limit gates)
                                      └─ AiProvider (adapter)
                                           ├─ GeminiProvider (live, native :generateContent, streaming-capable)
                                           ├─ OpenAiCompatibleProvider (live, streaming-capable)
                                           └─ MockAiProvider (dev/tests only, always isMock=true)
```

Clients: the full assistant lives at `/chat`; a floating Gemini assistant widget
(`apps/web/components/BobbyAssistant.tsx`) renders on every child page (self-gated on
the child session, hidden on `/chat`) and talks to the same `/ai/chat/stream` endpoint.

## Agents (modes)

| Mode | Purpose |
|---|---|
| `companion` (default) | General friendly learning chat |
| `storyteller` | Short original stories with moral |
| `reading-teacher` | Word help + comprehension questions |
| `learning-assistant` | Hints-first tutoring (math/science/language) |
| `quiz-master` | One-question-at-a-time quiz hosting |

Selected per request via `mode` in `POST /ai/chat` and `POST /ai/chat/stream` (web chat mode chips; mobile uses companion).

## Tools (backend-only, no SQL for the model)

`AiToolsService` exposes typed, ownership-checked functions the orchestration may use:
`searchStories`, `getStory`, `searchBooks`, `recommendBooks` (via AiService DB matching),
`getLearningProgress`, `getChildLearningLevel`, `saveLearningResult` (whitelisted activity
types only), `getAvailableActivities`. Chat requests include a **minimal grounding context**
(matching catalog titles/categories only) — no child names, contacts, or other PII are sent
to the provider; age/level/interests from the profile are the only child context.

## Provider configuration

| Env | Meaning |
|---|---|
| `AI_PROVIDER` | `openai` for live; anything else → mock-dev |
| `OPENAI_API_KEY` | Server-side secret (never in clients) |
| `OPENAI_BASE_URL` | Default `https://api.openai.com/v1` (any OpenAI-compatible endpoint) |
| `OPENAI_MODEL` | Default `gpt-4o-mini` |
| `AI_TIMEOUT_MS` | Per-call abort timeout (default 20000) |
| `AI_MAX_TOKENS` | Default 500 |
| `AI_DAILY_MESSAGE_LIMIT_PER_CHILD` | Quota (429 beyond) |

Retry policy: **no automatic retries** on provider errors (cost control); failures surface
as `502` on the non-streaming path and as an SSE `error` event on the streaming path.
Structured outputs (story/quiz generation) are JSON-mode with strict schema validation;
malformed output is rejected, never repaired silently.

## Streaming

`POST /ai/chat/stream` returns `text/event-stream`:
`data: {"delta":"..."}` chunks → final `data: {"done":true,"conversationId":"...","isMock":bool}`.
Moderation runs before streaming starts and on the assembled reply before persistence;
the stored assistant message is the moderated text. Token usage is recorded in `AIUsage`
(exact provider counts when available, estimated for streams).

## Safety pipeline (per chat request)

1. Parent gates: `aiChatAllowed` + daily screen-time limit (403 when exceeded).
2. Input moderation (PII / danger / injection / inappropriate) → safe canned reply, no model call.
   Emails/phone numbers are matched on the raw text before leetspeak folding
   (`0→o`, `1→i`, `@→a`), and phone matching is input-only so Bobby can still
   teach counting numbers in its replies.
3. Daily quota check (`AIUsage` count today → 429).
4. Provider call with agent + age-aware system prompt + minimal grounding.
5. Output moderation → replacement safe sentence if flagged.
6. Persist conversation + usage + learning activity (transaction).

## Assistant layer (understands + acts)

On top of the provider, Bobby now has a deterministic assistant layer
(`apps/api/src/ai/assistant-intent.ts` pure parser + `assistant.service.ts`
orchestration; `ai.service.ts` keeps the chat pipeline):

- **Intent detection** (Arabic MSA + Egyptian/Gulf dialect cues, and English):
  greeting, feeling (+emotion: bored/sad/scared/tired/angry/happy), story, book,
  recommend, quiz, game (mapped to concrete game keys), math_solve, math_practice,
  explain, word_meaning, joke, help. Arithmetic is parsed from digits,
  Arabic-Indic numerals (٣) and number words (خمسة زائد ثلاثة) and solved safely
  (single binary op, no `eval`).
- **Local fast-path replies** (no provider cost, still moderated + quota-counted):
  math solving with steps, age-banded practice problems with a hint-first tutoring
  loop (the child's numeric answer is checked against the last practice problem),
  a small kids' dictionary, jokes, empathy replies, and personalized greetings.
  Everything else falls through to the configured provider (Gemini/OpenAI-compatible).
- **Memory**: durable likes/dislikes stated by the child ("أنا بحب الديناصورات",
  "مبحبش الرياضيات") are extracted into the child profile's interests/subjects
  (PII-like strings are never memorized; moderated messages skip memory entirely).
  The API returns `remembered` so the UI can show what Bobby learned.
- **Actions + suggestions**: every chat/stream response carries `actions[]`
  (OPEN_STORY / OPEN_BOOK / OPEN_QUIZ / PLAY_GAME / PROMPT) grounded in real,
  age/level/language-matched catalog rows, and `suggestions[]` next-step chips.
  `GET /ai/assistant/suggestions` and `GET /ai/assistant/context` expose starters
  and the transparency summary.
- **Age-banded prompting**: vocabulary/length follows age bands (2–4, 5–7, 8–10,
  11–14); dialect input gets simple spoken-style Arabic back.
- **Clients**: web chat restores the latest conversation, renders action cards and
  suggestion chips, and adds mic input (Web Speech API) + read-aloud (TTS).
  Mobile chat does the same minus streaming/voice (native deps avoided).

## Testing

- Mock provider is used in CI/unit/e2e (explicitly flagged everywhere).
- Live verification: set a real key, `GET /health` must show `ai.isMock:false`, then run the
  smoke checklist in `docs/AI_INTEGRATION.md`. Streaming live path shares the same SSE
  contract and is covered by the mock stream unit test.
