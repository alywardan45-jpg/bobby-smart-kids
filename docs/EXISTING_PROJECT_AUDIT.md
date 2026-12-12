# Existing Project Audit — Bobby Smart Kids Prototype

Source audited: `index.html` (145 lines, 10,034 bytes, SHA-256
`7be9e7c8052c346bdbf22986d5523143078ce0dca03f8fdf6ac20b1b2ae8de79`).
A byte-identical backup (`bobby-smart-kids-index-backup.html`) was present beside it.
Both were copied unchanged to `prototype/` in this repo; the originals were not modified.

## What actually exists

Single static HTML file, Arabic-first (`lang="ar" dir="rtl"`), inline CSS + inline JS.
No backend, no build step, no persistence, no auth, no tests.

### Sections / screens (div cards toggled by `show(id)`)

| # | id | Content | Interactions |
|---|----|---------|--------------|
| 1 | `home` | Owl badge, "ماذا تريد أن تفعل اليوم؟" | 6 buttons: story, quiz, book, chat, about, welcome TTS |
| 2 | `story` | "الأسد والفأر" (The Lion and the Mouse), 3 parts, fable moral | Per-part listen buttons |
| 3 | `quiz` | One question: "من الذي ساعد الأسد؟" 2 answers | `check('صح'/'غلط')` client-side text result; no score, no persistence |
| 4 | `book` | Age-range buttons 4–6 / 7–9 / 10–12 | `suggest(age)` returns one of 3 hardcoded titles |
| 5 | `chatPage` | Single bubble `#chat`, text input `#msg` | `talk()` keyword routing (قصة / سؤال+لعب / كتاب / سلام), default greeting |
| 6 | `about` | "من هو بوبي؟" description | Back button only |

### Visual identity (preserved)

- Background `#FFF7ED` (warm cream), primary orange `#FF8A00` buttons,
  accents purple `#7C3AED`, green `#16A34A`, blue `#2563EB`, pink `#DB2777`.
- Cards: white, `border-radius:24px`, soft shadow, max-width 540px, centered.
- Story parts: cream `#FFF7ED` boxes with `#FFD9A0` border, radius 14px.
- Badge: `#FEF3C7` pill. Font: Arial. Headings purple.
- Mascot: emoji 🦉 + Flaticon owl image URL (right called `id=3069173`), `onerror` hides broken images.
- Imagery: Unsplash photos (lion, education, books) with `onerror` hide fallback.
- Touch targets: full-width ~15px-padding buttons — child-friendly, preserved as design principle.

### Business logic actually present

- `show(id)` — hide-all/show-one card navigation + scroll to top.
- `playSound(n)` — builds Google Translate TTS URLs (`translate.google.com/translate_tts`,
  `tl=ar`) with hardcoded Arabic strings per part, plays via `new Audio()`. **Not used in the new
  product** (unofficial endpoint, encodes full text in URL); replaced by browser `speechSynthesis`.
- `check(a)` — compares against literal `'صح'`; shows praise/retry text. Client-authoritative; replaced by server-scored quizzes.
- `suggest(age)` — 3 hardcoded titles by age band: الأرنب الشجاع / مغامرات سندباد / حكايات كليلة ودمنة.
- `talk()` — substring keyword routing; renders `innerHTML = 'أنت: '+v+...` (**XSS-unsafe**, input echoed unescaped).

### Mock / hardcoded data inventory

- 1 story (3 paragraphs, hardcoded HTML), 1 quiz question, 3 book titles, 5 chat replies, 6 TTS strings.
- No users, profiles, scores, history, settings, or content management of any kind.

### Defects / limitations found in the prototype

1. Chat echoes user input via `innerHTML` → XSS.
2. Quiz correctness decided in client; answer in page source.
3. External hotlinked images + Google TTS endpoint (availability/privacy risk).
4. No persistence — refresh loses everything.
5. No moderation, no PII protection, no age adaptation beyond 3 book bands.
6. Fixed 540px column; no real responsive, keyboard, or screen-reader semantics (`div` buttons).
7. "Made with Muse" credit line — removed from product UI per delivery principles.

## What is preserved vs. rebuilt

Preserved: Bobby owl identity 🦉, warm cream/orange/purple palette, Arabic-first RTL,
story→quiz→book→chat learning loop, listen-to-text idea (via native speech synthesis),
large touch-friendly buttons, fable content theme (rewritten as original seeded stories).
Rebuilt from scratch: everything persistent/authoritative (auth, DB, API, AI, scoring, games,
rewards, dashboards, moderation).
