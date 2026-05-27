# WCupPool26 - Architecture

## Overview

WCupPool26 is a World Cup prediction platform focused on:
- Match predictions
- League competition
- Automatic rankings
- Lightweight social competition

The architecture prioritizes:
- Fast MVP delivery
- Simplicity
- Maintainability
- Scalability for tournament traffic
- AI-assisted development workflow

---

# MVP Scope

## MVP Priorities

Build in dependency order:

1. Authentication
2. Onboarding
3. Match synchronization
4. Match predictions
5. Rankings
6. Leagues

## Out of MVP Scope

Defer to later phases:

- Advanced group-stage qualification scoring
- Best third-placed team logic
- Hypothetical knockout bracket generation from predicted standings
- Full player API synchronization

The MVP delivers a complete competitive loop without advanced tournament intelligence.

---

# Tech Stack

## Frontend

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react

## Backend

- Next.js Route Handlers
- Server Actions where appropriate

## Database

- PostgreSQL
- Prisma ORM

## Authentication

- Auth.js (NextAuth)
- Google Provider only

## Hosting

- Vercel
- Neon PostgreSQL

## Forms & Validation

- React Hook Form
- Zod

## Data Fetching

- TanStack Query

## Notifications

- sonner

---

# Application Architecture

## Monolithic Architecture

The MVP uses a monolithic architecture inside Next.js.

The application contains:
- Frontend
- API routes
- Authentication
- Server-side logic

inside the same repository and deployment.

### Goals

- Reduce complexity
- Accelerate development
- Simplify deployment
- Improve maintainability for solo development

---

# Rendering Strategy

## Server-First Approach

The application should prioritize React Server Components whenever possible.

### Preferred For

- Rankings
- Match listings
- League pages
- Dashboard pages
- Public pages

## Client Components

Client components should only be used when interactivity is required.

### Examples

- Forms
- Modals
- Filters
- Interactive prediction inputs

---

# Mobile Strategy

## Mobile-First Design

The application must prioritize mobile usability.

### Reasons

- Prediction platforms are primarily accessed through mobile devices.
- Match-day traffic is expected to be heavily mobile-oriented.

---

# Folder Structure

## Feature-Based Organization

The project should use feature-based organization.

### Example Structure

```txt
src/
  app/
  components/
  features/
    auth/
    dashboard/
    leagues/
    matches/
    players/
    predictions/
    rankings/
  domain/
    scoring/
    locking/
    rankings/
  lib/
  services/
  server/
  types/
```

---

# API Architecture

## Route Handlers

The MVP uses Next.js Route Handlers.

### Reasons

- Simpler setup
- Easier deployment
- Industry-standard approach
- Better learning experience

---

# Authentication Flow

## Authentication Provider

The platform uses Google authentication only.

### Flow

1. User logs in with Google
2. User completes onboarding
3. User selects:
   - username
   - champion prediction (team selector)
   - top scorer prediction (player autocomplete from seeded `Player` list)
4. User is automatically inserted into:
   - Global League
   - National Team Fan League (based on champion selection)

### Top Scorer Selection

- Users search and select a player from the `Player` table.
- Free-text entry is not supported.
- Players are seeded manually for MVP (no full player API required).
- Autocomplete filters by player name and optionally by national team.

---

# Authorization Rules

## Prediction Editing

Users can:
- create predictions
- edit predictions

until the official match start time.

## Locked Predictions

Predictions become locked dynamically based on:
```txt
match.startTime <= currentTime
```

## League Ownership

League owners:
- cannot leave leagues
- can manage league settings

---

# Database Strategy

## ORM

Prisma ORM is responsible for:
- database schema
- migrations
- queries
- type generation

## Database

PostgreSQL is the primary database.

### Reasons

- Relational consistency
- Prisma compatibility
- Scalability
- Excellent developer experience

---

# Synchronization Strategy

## Football API

The system synchronizes:
- teams
- matches
- match results
- match statuses
- knockout fixture availability

from an external football API.

Knockout matches become available for prediction only when the API confirms official bracket fixtures. The sync layer sets `isPredictionAvailable` on match records accordingly.

Recommended provider:
- Football-Data.org

## Synchronization Flow

1. Scheduled synchronization starts
2. API data is fetched
3. Data is normalized
4. Database records are updated
5. Rankings are recalculated if necessary

## Synchronization Frequency

Recommended:
```txt
every 5 minutes
```

## Source of Truth

The local database is the application's source of truth.

External APIs:
- provide updates
- do not directly drive frontend state

---

# Scoring System

## Domain Service

Match scoring logic lives in a dedicated domain module (`domain/scoring/`).

### Match Points

| Condition | Points |
|-----------|--------|
| Exact score | 5 |
| Correct outcome / winner | 3 |
| Correct qualification method | 2 |

### Special Predictions

| Condition | Points |
|-----------|--------|
| Correct champion | 20 |
| Correct top scorer | 10 |

### Design Rules

- Scoring functions are pure and deterministic (input: prediction + official result → output: points).
- Points are persisted on each `Prediction` record after official results update.
- Group stage matches use exact score and outcome only.
- Qualification method points apply only to knockout matches resolved in extra time or penalties.

---

# Ranking System

## Ranking Calculation

Rankings are recalculated whenever:
- official results change
- matches finish
- prediction scores update
- champion or top scorer results are finalized

## Point Persistence

Prediction points are stored in the database per prediction.

### Reasons

- Faster ranking queries
- Simpler ranking calculation
- Easier debugging
- Better scalability

## Tie-Breakers

Applied in order:

1. Total points
2. Most exact score predictions
3. Most correct outcome predictions
4. Earliest last prediction update timestamp

---

# State Management Strategy

## TanStack Query

TanStack Query is responsible for:
- client-side fetching
- caching
- background refetching
- polling

### Examples

- rankings
- live match updates
- league data

---

# Realtime Strategy

## Polling-Based Updates

The MVP uses polling instead of websockets.

### Reasons

- Lower complexity
- Easier deployment
- Simpler infrastructure
- Sufficient for tournament usage

### Recommended Polling Intervals

```txt
Rankings: 30 seconds
Matches: 30 seconds
Leagues: 60 seconds
```

---

# Form Strategy

## React Hook Form

Forms use React Hook Form for:
- state management
- performance optimization
- validation integration

## Zod Validation

Zod is used for:
- frontend validation
- backend validation
- schema reuse
- type inference

### End-to-End Validation

Validation schemas should be reusable between:
- frontend
- route handlers
- server actions

---

# Error Handling Strategy

## Centralized Error Handling

The application should use:
- consistent API responses
- standardized validation errors
- predictable error formats

## Logging

The MVP uses:
```txt
console.log
```

Structured logging can be introduced later if necessary.

---

# Deployment Strategy

## Frontend Deployment

The application is deployed on Vercel.

## Database Hosting

The PostgreSQL database is hosted on Neon.

## Environment Variables

Environment variables use:
- `.env.local` for local development
- Vercel Environment Variables for production

### Examples

```env
DATABASE_URL=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
FOOTBALL_API_KEY=
```

---

# Internationalization Strategy

## Internal Language

The internal codebase must use English.

This includes:
- database models
- routes
- variables
- APIs
- documentation

## MVP Frontend Language

The MVP user interface uses Brazilian Portuguese.

---

# Admin Strategy

## Prisma Studio

Administrative operations during MVP development use Prisma Studio.

No dedicated admin panel is planned for the MVP.

---

# Performance Strategy

## Initial MVP Strategy

The MVP prioritizes:
- simplicity
- maintainability
- development speed

before advanced optimization.

## Future Improvements

Potential future improvements:
- Redis caching
- websocket support
- background queues
- advanced monitoring
- CDN optimization

---

# Testing Strategy

## MVP Approach

The MVP uses a lightweight, focused testing strategy. It is not enterprise-level, but it covers the highest-risk business logic.

### Unit Tests (Required)

Test pure domain functions with deterministic inputs:

- **Scoring logic** — exact score, outcome, qualification method, champion, top scorer point calculations
- **Prediction lock logic** — lock before `startTime`, reject edits after
- **Tie-break ordering** — correct sort order across all four tie-break criteria

### Integration Tests (Recommended)

- Prediction create/update API with lock validation
- Onboarding flow persisting champion, top scorer, and auto-league assignment

### Manual / Smoke Validation

- Sign in → onboarding → predict match → verify ranking update after result sync

### Not Required for MVP

- Full end-to-end browser test suite
- Load testing
- Snapshot testing of UI components

### Tooling

Use Vitest (or the project's chosen test runner) with tests colocated near domain modules:

```txt
src/domain/scoring/scoring.test.ts
src/domain/locking/locking.test.ts
src/domain/rankings/tiebreak.test.ts
```

---

# Player Data Strategy

## MVP Seeding

- `Player` records are seeded manually via Prisma seed script.
- Include main expected World Cup players per qualified nation.
- `apiId` is optional and can remain null.

## Frontend

- Top scorer selection uses client-side autocomplete against the seeded player list.
- TanStack Query caches the player list for onboarding and profile editing.

## Not in MVP

- Full player API synchronization
- Player statistics or performance tracking

---

# AI-Assisted Development Strategy

## Documentation-Driven Workflow

Development should follow:
```txt
documentation → architecture → implementation
```

## AI Context

AI tools should use:
- vision.md
- business-rules.md
- database.md
- architecture.md

as the primary project context.

## Cursor Workflow

Cursor should primarily assist with:
- implementation
- refactoring
- boilerplate generation
- debugging
- repetitive tasks

Critical product and architecture decisions should remain human-driven.