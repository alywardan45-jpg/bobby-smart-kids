# Bobby AI Integration

All AI traffic flows **web/mobile → NestJS (`/api/v1/ai/*`) → provider**. API keys exist only
in the API process environment (`OPENAI_API_KEY`). Nothing AI-related runs in a client.

## Provider adapter

`apps/api/src/ai/ai.provider.ts` defines one interface:

```ts
interface AiProvider {
  name: string; model: string; isMock: boolean;
  chat(messages, opts?: { json?: boolean; maxTokens?: number }): Promise<AiResult>;
}
```

Two implementations:

1. **`OpenAiCompatibleProvider`** (live) — POSTs to `{OPENAI_BASE_URL}/chat/completions`
   (default `https://api.openai.com/v1`, model `gpt-4o-mini`) with an `AbortController`
   timeout (`AI_TIMEOUT_MS`, default 20 s), optional `response_format: json_object` for
   structured calls, and usage extraction (`usage.prompt_tokens/completion_tokens`).
   Non-2xx or empty responses raise errors surfaced as `502` by the service — never faked.
2. **`MockAiProvider`** (development only) — deterministic, keyword-aware sample responses
   (Arabic/English), including schema-valid story/quiz JSON. It is selected **only** when
   `AI_PROVIDER=mock` (default) or when `AI_PROVIDER=openai` but no key is configured
   (a server warning is logged in that case).

### Honesty rule

`isMock: true` propagates everywhere: API responses (`isMock`, `provider`, `model`),
`AIMessage.isMock` / `AIUsage.isMock` rows, `GET /ai/provider`, `GET /health`, the admin AI
dashboard (badged “Mock (dev)”), and a visible label in the web/mobile chat UI. There is no
code path where a mock reply is presented as live AI.

## Capabilities

| Capability | Endpoint | How it works |
|---|---|---|
| Educational chat | `POST /ai/chat` | System prompt carries child age/level/interests + safety rules; last 10 turns of context; output re-moderated before return. |
| Story generation | `POST /ai/stories/generate` | JSON mode; validated shape (`title`, `moral`, `parts[]`); persisted as a **DRAFT** story (admins can publish). |
| Book recommendations | `GET /ai/recommendations` | Deterministic DB matching (age/level/language/interests) with written reasons — no model hallucination of catalog items. |
| Quiz generation | `POST /ai/quizzes/generate` | JSON mode; strict per-question validation (options unique, correctIndex in range); persisted as a playable (PUBLISHED) quiz. |

## Safety & quotas (enforced in `ai.service.ts` + `moderation/`)

- **Input moderation before any model call:** PII patterns (email/phone/address/school),
  danger/self-harm language, prompt-injection phrases, and a conservative inappropriate-term
  list. Flagged input short-circuits to a safe, age-appropriate canned reply and logs a
  `ModerationEvent` (hash only).
- **Output moderation:** model replies are re-screened; flagged output is replaced with a
  safe sentence and logged.
- **System prompt rules:** Bobby is an AI (never claims to be human), stays in Arabic/English
  per child preference, keeps answers short, gives hints before answers, never solicits
  personal information, never encourages secrecy from parents, and refuses medical/legal/
  dangerous instructions with a trusted-adult redirect.
- **Quotas:** per-child daily message cap (`AI_DAILY_MESSAGE_LIMIT_PER_CHILD`, default 50)
  enforced by counting today's `AIUsage` rows → HTTP 429. Every call records tokens/provider/
  model/capability in `AIUsage` for admin analytics and cost control.
- **Errors/timeouts:** provider failures → `502 Bad Gateway` with the provider error message;
  malformed structured output → `502` (validation failure), never silently accepted.

## Going live checklist

1. Set `AI_PROVIDER=openai`, `OPENAI_API_KEY`, optionally `OPENAI_BASE_URL`/`OPENAI_MODEL`.
2. Restart the API; verify `GET /api/v1/health` shows `ai.isMock: false`.
3. Run the optional credentialed smoke test: `POST /ai/chat` with a test child and confirm a
   non-mock reply + an `AIUsage` row with `isMock=false`.
4. Tune `AI_DAILY_MESSAGE_LIMIT_PER_CHILD`, `AI_MAX_TOKENS`, `AI_TIMEOUT_MS` for your budget.
