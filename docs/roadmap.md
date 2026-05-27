# WCupPool26 - Development Roadmap

This roadmap converts the current product and architecture decisions into an implementation plan that is fast to execute, easy to maintain, and realistic for solo development.

It is intentionally dependency-first and MVP-first.

---

## Guiding Principles

- Build the smallest complete competitive loop first.
- Prioritize irreversible decisions early (schema, auth, scoring rules).
- Keep domain logic centralized and testable (`scoring`, `locking`, `rankings`).
- Prefer simple operational workflows over automation for MVP (Prisma Studio for manual resolutions).
- Defer advanced tournament intelligence until core user value is stable.

---

## Final MVP Constraints (Locked)

- Tournament start uses environment variable:
  - `NEXT_PUBLIC_TOURNAMENT_START`
- Top scorer final resolution is manual (Prisma Studio / direct DB update + ranking recalculation).
- `isPredictionAvailable`:
  - Group stage: always `true`
  - Knockout: `true` only after official matchup confirmation from API/FIFA
- Group standings UI is optional in MVP and can be postponed.
- Champion and top scorer points are awarded only after tournament finishes.
- Keep current `MatchStage` enum (including `ROUND_32`) and validate API format during implementation.

---

## Recommended Implementation Order (Dependency-First)

1. Project foundation + schema + auth
2. Onboarding + official leagues + player selection
3. Match sync + prediction availability rules
4. Prediction flow + lock validation
5. Scoring + ranking recalculation + tie-breaks
6. Leagues UX and leaderboard views
7. Lightweight tests and release hardening

---

## Core MVP Phases

## Phase 0 — Foundation and Guardrails

### Goal
Establish a stable base so all next phases can move quickly without rework.

### Scope
- Validate environment variables and runtime checks:
  - `DATABASE_URL`
  - `AUTH_GOOGLE_ID`
  - `AUTH_GOOGLE_SECRET`
  - `FOOTBALL_API_KEY`
  - `NEXT_PUBLIC_TOURNAMENT_START`
- Set up Prisma schema/migrations for:
  - `User`, `League`, `LeagueMember`, `Team`, `Player`, `Match`, `Prediction`
- Add key constraints/indexes:
  - unique username
  - unique league name (case-insensitive strategy)
  - unique `(userId, matchId)` for predictions
- Add starter seed scripts:
  - official leagues (Global + fan leagues)
  - minimal `Player` dataset for top scorer selection

### Milestone
Local environment can boot with migrated DB and seeded baseline entities.

### Suggested Commit Boundaries
1. `chore(env): add required env validation and docs`
2. `feat(db): create initial prisma schema and migrations`
3. `feat(seed): add official leagues and player seed scripts`

### Technical Risks
- Case-insensitive uniqueness strategy for league names may vary by DB collation.
- Poor seed quality can break onboarding UX (missing players/official leagues).

---

## Phase 1 — Authentication and Onboarding

### Goal
Get users authenticated and fully initialized for competition.

### Scope
- Google login with Auth.js.
- Onboarding form:
  - username
  - champion team
  - top scorer player (autocomplete from `Player`)
- Auto-join logic:
  - Global League
  - Champion fan league
- Tournament lock behavior for champion/top scorer:
  - editable before `NEXT_PUBLIC_TOURNAMENT_START`
  - locked after start
  - users registering after start must pick once and then lock

### Milestone
New user can sign in, complete onboarding, and appear in required official leagues.

### Suggested Commit Boundaries
1. `feat(auth): add google login and protected session flow`
2. `feat(onboarding): implement username champion and top-scorer setup`
3. `feat(leagues): auto-join global and fan leagues on onboarding`

### Technical Risks
- Race conditions on first-login user creation + league assignment.
- Lock logic around tournament boundary timestamp/timezone.

---

## Phase 2 — Match Sync and Availability Rules

### Goal
Populate reliable fixtures/results and gate predictions correctly.

### Scope
- Build synchronization job (poll every 5 minutes):
  - upsert teams
  - upsert matches/results/status
- Enforce `isPredictionAvailable`:
  - group stage: always `true`
  - knockout: only when official matchup exists in API data
- Normalize external payload to internal models.
- Keep local DB as source of truth.

### Milestone
Fixture list stays updated, and only valid matches are open for predictions.

### Suggested Commit Boundaries
1. `feat(sync): add teams and matches upsert pipeline`
2. `feat(matches): implement prediction availability rules by stage`
3. `feat(sync): add scheduled sync trigger and idempotency safeguards`

### Technical Risks
- API payload shape drift or partial updates.
- Duplicate job execution causing conflicting writes.

---

## Phase 3 — Predictions and Locking

### Goal
Deliver the core interaction loop: users predict matches before kickoff.

### Scope
- Prediction APIs/UI for create/update.
- Lock enforcement:
  - reject edits when `match.startTime <= now`
- Knockout draw rule:
  - require advancing team + qualification method
- Pending predictions indicator on dashboard.

### Milestone
Users can submit and edit predictions safely until kickoff; invalid edits are blocked.

### Suggested Commit Boundaries
1. `feat(predictions): create and update prediction endpoints`
2. `feat(predictions): enforce kickoff lock validation`
3. `feat(predictions): require knockout advancing-team and method on draw`
4. `feat(ui): add pending predictions status on dashboard`

### Technical Risks
- Boundary bugs at kickoff minute (server clock, timezone conversion).
- Inconsistent validation between frontend and backend.

---

## Phase 4 — Scoring and Rankings

### Goal
Make competition meaningful through accurate points and leaderboards.

### Scope
- Implement deterministic scoring domain logic:
  - exact score = 5
  - correct outcome/winner = 3
  - correct qualification method = 2
- Persist prediction point breakdown:
  - `exactScorePoints`, `outcomePoints`, `qualificationTypePoints`, `totalPoints`
- Ranking recomputation after official result updates.
- Tie-break ordering:
  1. total points
  2. most exact score predictions
  3. most correct outcome predictions
  4. earliest last prediction update timestamp
- Champion/top scorer scoring:
  - award only after tournament officially ends
  - resolved manually in MVP then recalc rankings

### Milestone
Rankings update correctly from real results with deterministic tie-break behavior.

### Suggested Commit Boundaries
1. `feat(scoring): add pure scoring engine for match predictions`
2. `feat(rankings): implement recompute pipeline and tie-break ordering`
3. `feat(scoring): add tournament-final champion and top-scorer awarding flow`

### Technical Risks
- Scoring regressions if logic is spread across route handlers.
- Expensive ranking queries without proper aggregation/indexing.

---

## Phase 5 — Leagues Experience and MVP Hardening

### Goal
Complete the multiplayer experience and stabilize for release.

### Scope
- League creation/join:
  - public search/join
  - private invite code join
- League ownership rule:
  - owner cannot leave without transfer
- Global + league rankings pages (polling-based freshness).
- Basic error states, empty states, mobile polish.
- Lightweight automated tests focused on business-critical logic:
  - scoring
  - locking
  - tie-break ordering

### Milestone
Users can compete in global and private/public leagues with stable core flows.

### Suggested Commit Boundaries
1. `feat(leagues): add public private league creation and join flows`
2. `feat(leagues): enforce owner leave restrictions and membership rules`
3. `feat(rankings): add league leaderboard views and polling refresh`
4. `test(core): add scoring locking and tie-break unit tests`
5. `chore(mvp): polish mobile states validation errors and release checklist`

### Technical Risks
- Invite code collisions or brute-force behavior if code generation is weak.
- Ranking page load can degrade with larger league membership if query shape is inefficient.

---

## MVP+ (After Core MVP Launch)

These are valuable, but should not block first release.

## Phase M1 — Group Standings Visualization (Optional)

### Scope
- Derived group standings UI from user predictions (display-only).
- Keep decoupled from knockout availability and scoring logic.

### Why Later
Useful feature, but not required for core prediction + ranking loop.

---

## Phase M2 — Advanced Group Qualification Logic

### Scope
- Bonus scoring for qualified teams/final positions/perfect group.
- Qualification validation only after official qualification is finalized.

### Why Later
Adds rule complexity and tournament-format sensitivity.

---

## Phase M3 — Operational Improvements

### Scope
- Better sync observability (structured logs, retry metadata).
- Admin helper scripts for final-tournament scoring actions.

### Why Later
Improves reliability, not core user value.

---

## Optional Future Improvements (Not MVP / Not MVP+ Critical)

- Full player API synchronization
- Rich player metadata and statistics
- Websocket-based realtime
- Redis caching layer
- Background queue infrastructure
- Advanced monitoring and alerting

These remain optional and should be adopted only when a clear scaling problem appears.

---

## Immediate Start Checklist

Use this checklist to start implementation today:

1. Confirm `.env.local` includes `NEXT_PUBLIC_TOURNAMENT_START`.
2. Create/adjust Prisma schema for `Player` and updated `Prediction` fields.
3. Add seed data for official leagues + players.
4. Implement Google auth + onboarding flow.
5. Implement match sync with `isPredictionAvailable` rules.
6. Build prediction APIs with lock and knockout-draw validation.
7. Build scoring/recalculation pipeline and global leaderboard.
8. Add league create/join flows and league rankings.
9. Add lightweight unit tests for scoring/locking/tie-break.
10. Run final manual smoke flow from sign-in to ranking update.

---

## Definition of Done (Core MVP)

Core MVP is done when all conditions below are true:

- A new user can sign in, onboard, and join official leagues automatically.
- Matches sync from API and prediction availability works by stage.
- Users can submit/edit predictions until kickoff; locked edits are rejected.
- Points and rankings are recalculated correctly from official results.
- League competition works for public and private leagues.
- Champion/top scorer final points can be applied manually after tournament finish.
- Critical business logic has lightweight automated coverage.
- App is stable on mobile and deployable on Vercel + Neon.
