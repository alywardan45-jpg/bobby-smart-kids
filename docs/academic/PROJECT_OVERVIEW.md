# Project Overview — Bobby Smart Kids Ecosystem

## Problem statement

Young children (ages 2–14) learn best through stories, play, and guided questioning, yet
most educational apps either lack parental visibility, expose children to unmoderated AI or
stranger contact, or are locked to a single language. Arabic-speaking families in particular
have few safe, Arabic-first learning platforms where a parent can see exactly what a child
read, played, and asked.

## Objectives

1. Provide a safe, Arabic-first (with English) learning ecosystem for children: stories,
   books, quizzes, and educational games in one coherent product.
2. Give every child an age-aware AI companion (Bobby the owl) that answers questions,
   tells stories, recommends books, and generates practice — under strict moderation and
   parental consent, never as a public/social space.
3. Give parents full visibility and control: child profiles, progress analytics, usage
   limits, safety settings, and data-deletion rights.
4. Demonstrate production-minded full-stack engineering: typed APIs, relational persistence,
   server-authoritative game/quiz scoring, authentication security, containerized deployment,
   and automated tests.

## Scope (MVP)

**In scope:** parent accounts + child profiles; story reader with progress and favorites;
book catalog with recommendations; server-scored quizzes; three playable games (memory,
word-builder, math); XP/levels/achievements; Bobby AI chat/story/quiz generation behind a
provider adapter; moderation and usage quotas; parent dashboard; admin dashboard; web +
mobile clients; Docker deployment; automated tests; academic documentation.

**Out of scope for the MVP:** public social features of any kind, payments/subscriptions,
offline mode, voice calls, third-party curriculum integrations, multi-tenancy/schools
mode, and certified legal compliance (documented as pre-launch work).

## Stakeholders

| Stakeholder | Interest |
|---|---|
| Children (2–14) | Safe, delightful, age-appropriate learning and play |
| Parents/guardians | Consent, visibility, control, trust |
| Administrators/teachers (operators) | Content management, moderation review, usage oversight |
| Evaluators (university) | A defensible, working system matching its documentation |

## Expected outcomes

A runnable, tested system (web + mobile + API + database) in which a parent can register,
create child profiles, and watch real learning data accumulate; a child can read, play,
answer, chat with Bobby, and earn rewards; and an admin can manage content and review
moderation/AI usage — all demonstrated live from a clean checkout with Docker.
