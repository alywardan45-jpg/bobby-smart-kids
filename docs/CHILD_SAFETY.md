# Child Safety & Privacy

Safety is a core feature of Bobby Smart Kids, not a bolt-on. This document describes what is
implemented, what the product deliberately does **not** do, and the legal/operational work
that remains before a public launch.

## Implemented safeguards

- **Parental gate:** accounts are created by parents only. Children exist as profiles under a
  parent account; a child-scoped session is issued only by the owning parent. No child
  self-registration.
- **No stranger contact:** there is no public chat, messaging, friending, or public child
  profile anywhere in the MVP. The only conversational partner is Bobby (the AI), supervised
  by the parent account holder.
- **Input moderation (before the model):** detects and responds safely to
  - *Personal information* (emails, phone-like numbers, address/home/school disclosures):
    Bobby does not repeat it, explains that personal information must stay private, and
    directs the child to a trusted parent/guardian. The event is logged (hash only).
  - *Danger/harm language:* calm safe-response urging immediate contact with a trusted adult
    or local emergency services; severity `high`.
  - *Prompt injection:* attempts to override instructions or extract the system prompt are
    refused with a friendly redirect to learning topics.
  - *Inappropriate words:* blocked with a kind-words redirect.
- **Output moderation:** every AI reply is re-screened; flagged content is replaced with a
  safe sentence before it reaches the child, and the event is logged.
- **Age-aware AI:** the system prompt includes the child's calculated age, reading level,
  interests, and favorite subjects; vocabulary and difficulty adapt accordingly. Content
  catalogs (stories/books/quizzes) are age-band filtered.
- **Parental controls:** parents manage profiles, daily usage limits, language, and can
  request full family-data deletion (account suspended, sessions revoked, audit-logged).
  Parents see progress, reading history, quiz/game activity, rewards, and (via admin
  oversight) moderation events exist for review.
- **Data minimization:** profiles collect only what learning needs (display name, DOB for age
  banding, language, levels, interests). Moderation logs store a SHA-256 hash prefix of
  flagged text — not the raw child text. AI transcripts are stored per the configured
  retention decision (see below).

## Product rules for Bobby (system prompt)

Bobby never: asks for addresses/phone/school/passwords; encourages keeping secrets from
parents; claims to be human; provides medical, legal, or dangerous instructions. In danger
situations Bobby directs the child to a trusted adult / emergency services and does not try
to substitute for professional help.

## Legal & compliance — honest status

This section is engineering documentation, **not legal advice**, and the project makes **no
certification or compliance claim**.

- **COPPA (US):** if offered to children under 13 in the US, verifiable parental consent,
  a clear privacy policy, data-minimization/retention/deletion workflows, and safeguards
  would be required. The consent records and deletion-request flow here are technical
  building blocks; the legal program (notice, consent verification method, retention
  schedule, third-party AI-processor terms) must be completed with counsel before launch.
- **Local laws:** Egypt's Personal Data Protection Law (No. 151/2020) and other regional
  regimes may apply (default timezone `Africa/Cairo`). Data-controller/processor roles,
  cross-border transfer (AI provider region), and child-specific protections need review.
- **AI provider terms:** confirm the provider's data-retention/training policies for child
  data; prefer zero-retention/enterprise settings where available, and disclose processors
  in the privacy policy. Consider self-hosted/regional models if policy requires.

## Retention decision (configure before launch)

Decide and document: how long `AIMessage` transcripts and `LearningActivity` rows are kept,
who may view them (parent of that child; admins only under policy), and automatic purge jobs.
The schema supports per-child filtering; no retention job ships in this MVP — **do not launch
with real children until retention + access policy is implemented and published.**

## Incident posture

Moderation events (category/severity/hash, timestamp, child id) give admins a review queue
without storing raw flagged text in that table. If a `DANGER` event occurs, follow your
written safeguarding escalation procedure — software responses never replace human duty of care.
