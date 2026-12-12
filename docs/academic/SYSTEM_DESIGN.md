# System Design — Bobby Smart Kids

## Architecture diagram (Mermaid)

```mermaid
flowchart LR
  subgraph clients [Clients]
    W[Next.js Web<br/>Arabic RTL / English LTR]
    M[Expo Mobile<br/>React Native]
  end
  subgraph api [NestJS API — modular monolith]
    G[Global guards<br/>JWT auth + roles]
    A[Auth & Children]
    C[Content: stories/books/reading]
    Q[Quizzes & Games<br/>server-scored]
    AI[AI service<br/>chat/story/quiz/recommend]
    MOD[Moderation]
    RWD[Rewards]
    DSH[Dashboards & Admin]
    G --> A & C & Q & AI & DSH
    AI --> MOD
    Q --> RWD
    C --> RWD
  end
  subgraph data [Data]
    DB[(PostgreSQL via Prisma)]
  end
  subgraph ext [External]
    P[OpenAI-compatible provider<br/>or labelled mock-dev]
  end
  W -->|Bearer JWT| G
  M -->|Bearer JWT| G
  A & C & Q & AI & DSH --> DB
  AI -->|server-side only| P
```

## Module responsibilities

See `docs/ARCHITECTURE.md` for the full module table. In short: controllers stay thin;
services own business rules (ownership, scoring, quotas, moderation); rewards and moderation
are global services reused across features.

## Key workflows

```mermaid
sequenceDiagram
  participant P as Parent (web/mobile)
  participant API as NestJS API
  participant DB as PostgreSQL
  participant AI as AI Provider
  P->>API: POST /auth/login
  API->>DB: verify bcrypt hash, issue tokens (refresh hashed)
  P->>API: POST /children/:id/select (parent token)
  API-->>P: child-scoped JWT (role=CHILD, childId)
  P->>API: POST /ai/chat {childId, message}
  API->>API: input moderation + quota check
  API->>AI: chat completion (age-aware system prompt)
  AI-->>API: reply
  API->>API: output moderation
  API->>DB: messages + AIUsage + activity
  API-->>P: reply (+ isMock flag when dev provider)
```

## Technology rationale

- **NestJS + TypeScript:** structured modules, decorators for guards/DTOs, first-class Swagger.
- **PostgreSQL + Prisma:** relational integrity for family/ownership graphs, migrations, typed client.
- **Next.js (web):** server/client components, fast production builds, easy RTL via `dir`.
- **Expo/React Native (mobile):** one codebase for iOS/Android sharing the same API contracts.
- **Provider adapter for AI:** swap OpenAI-compatible vendors (or self-hosted models) by env config only.
- **Docker Compose:** one-command evaluation environment with health-gated DB startup.

## Design principles applied

Server-authoritative scoring/rewards; moderation inside the request path; explicit mock
labelling; ownership checks in services (not just UI hiding); design tokens inherited from the
prototype (cream `#FFF7ED`, orange `#FF8A00`, purple `#7C3AED`) extended into a consistent system.
