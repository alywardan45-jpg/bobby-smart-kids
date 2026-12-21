# Bobby Smart Kids — Backend

Dependency-free Node server (ESM). It serves the built frontend from
`../dist` and proxies ElevenLabs so the API key never reaches the browser.
It replaces the old `token-broker/`.

## Run

```bash
cp server/.env.example server/.env   # then fill in key + voice id
npm run build                        # build the frontend into dist/
node server/server.mjs               # http://localhost:8787
```

Configuration is read from `server/.env` (see `.env.example`). Without a key
the site and the local assistant still work; voice endpoints return `503`.

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | `{ ok, configured, voiceIdConfigured, model, ttsModel, sttModel }` (no secrets) |
| `POST /api/tts` | `{ text, lang: "ar" \| "en", speed? }` → `audio/mpeg` (disk+memory cache, `X-Cache: HIT\|MISS`) |
| `POST /api/assistant/transcribe?lang=ar\|en` | Raw audio body (`audio/*`, max 10 MB) → `{ text }` via ElevenLabs Scribe |
| `POST /api/assistant/chat` | `{ message, lang, storyContext?, history? }` → `{ reply, intent, question? }` from the local child-safe engine (`assistant-engine.mjs`, no LLM) |

Errors are JSON: `{ ok: false, error: { code, message: { ar, en } } }`.

TTS audio is cached under `server/.cache/` (gitignored), keyed by
text + language + voice + model + speed, so repeated story pages do not
spend ElevenLabs credits again.
