# User Guide — Bobby Smart Kids

## For parents

1. **Create account** (`/register`): name, email, password (8+ chars). Tick the AI-consent
   box to allow Bobby chat for your children; you can revoke it later in Settings.
2. **Add a child** (Parent Dashboard): name, date of birth (age is calculated for you),
   language (Arabic/English), interests, daily limit in minutes.
3. **Child controls** (on each child card): turn Bobby AI chat on/off per child.
4. **Start as child**: opens the kid experience with only that child's content.
5. **Follow progress** (`/progress`): XP/level, stories finished, quiz scores by topic,
   strengths & improvement areas, last-7-days activity, reading history. **Rewards** page
   shows badges, skills, and the daily streak.
6. **Settings** (`/parent/settings`): profile/language/timezone, default screen-time +
   weekly report toggle, **export your family data** (JSON download), **revoke AI consent**,
   active sessions/devices (revoke any), and the data-deletion request.

Demo (local seed): `parent@bobby.local / Parent123!` — includes child «ليان».

## For children

- 🏠 **Home**: big tiles for stories, books, chat, quizzes, games, rewards.
- 📖 **Stories**: read part by part, 🔉 listen, advance pages (progress saves), finish for the moral + XP. ❤️ favorite stories.
- 📚 **Books**: search/filter; ask Bobby to recommend a book for your age/level/interests.
- 💬 **Chat with Bobby**: choose a mode (friend, storyteller, reading teacher, learning
  assistant, quiz master), ask anything educational. Never share your address, phone, or
  school — Bobby will remind you and won't repeat it.
- ❓ **Quizzes**: multiple choice, true/false, fill-in-the-blank, word-order — explained answers after you submit.
- 🎮 **Games**: memory, word builder, spelling, math, letters, shapes, animals, vocabulary,
  word matching, picture puzzle, reading challenge — each scores and saves progress.
- 🏅 **Rewards**: XP, levels, streaks, skill percentages, badges.

## For admins / content managers / moderators

- Log in with a staff account (seeded demo: `admin@bobby.local`, `content@bobby.local`,
  `moderator@bobby.local`, `super@bobby.local` — change passwords before any real use).
- **Admin dashboard**: totals, AI usage (mock/live flagged), moderation events, audit log,
  request metrics (`/admin/metrics`), user enable/disable.
- **Content**: publish stories (separate parts with a blank line in the form; chapters/pages
  are created automatically), manage books, optionally upload a cover image to object storage.
- **Moderation**: review safety events (hash-only excerpts), read parent feedback.

## Mobile

Install/run with Expo (`cd apps/mobile && npx expo start`), scan with Expo Go or a dev build.
First launch shows a splash + short onboarding. Parent login and child selection mirror the
web flows; tokens are stored in the device secure store. Push notifications register
automatically after login when running a build that supports them (Expo Go may skip this —
learning features work regardless).
