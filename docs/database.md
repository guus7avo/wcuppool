# WCupPool26 - Database Design

## Overview

The database is designed to support:
- World Cup match predictions
- Public and private leagues
- Automatic rankings
- Champion and top scorer predictions
- Official competition synchronization

The database should prioritize:
- Simplicity
- Predictable relationships
- Easy ranking calculation
- AI-assisted maintainability
- MVP scalability

---

## MVP Data Scope

### Included in MVP

- Users, leagues, league membership
- Teams, matches, predictions
- Players (minimal, manually seeded)
- Match scoring point fields
- Champion and top scorer predictions on user

### Deferred Beyond MVP

- Group-stage qualification bonus scoring tables
- Best third-placed team calculation storage
- Player statistics, clubs, or full player API sync
- Hypothetical knockout bracket generation

---

# Core Entities

## User

Represents a platform user.

### Responsibilities

- Authentication
- Username management
- Match predictions
- League participation
- Champion prediction
- Top scorer prediction
- Ranking participation

### Main Fields

```txt
id
googleId
email
username
displayName
avatarUrl

championTeamId
topScorerPlayerId

createdAt
updatedAt
```

### Notes

- Authentication uses Google login only.
- Usernames must be unique.
- Users can change usernames.
- Champion prediction references `Team`.
- Top scorer prediction references `Player` (not free text).
- Champion and top scorer predictions become locked after tournament start.

---

## Player

Represents a selectable player for top scorer predictions.

### Responsibilities

- Top scorer prediction selection
- Autocomplete/search in onboarding and profile

### Main Fields

```txt
id
apiId

name
teamId

createdAt
updatedAt
```

### Notes

- `apiId` is optional. The MVP does not require full player API integration.
- Players are initially seeded manually with main World Cup players.
- The MVP does not store player statistics, clubs, leagues, or historical data.
- `teamId` references the player's national team for display and filtering.

---

## League

Represents a user-created or official league.

### Responsibilities

- Group users
- Generate rankings
- Manage invite codes
- Control visibility

### Main Fields

```txt
id
name
description
code

isOfficial
isPublic

createdById

createdAt
updatedAt
```

### Notes

- League names must be globally unique.
- League uniqueness should be case-insensitive.
- Official leagues use `isOfficial = true`.
- Private leagues use invite codes.
- Public leagues are searchable.
- Official leagues cannot be left by users.

---

## LeagueMember

Represents user participation inside leagues.

### Responsibilities

- Connect users and leagues
- Store member roles

### Main Fields

```txt
id

userId
leagueId

role

createdAt
```

### Notes

- One user can join multiple leagues.
- One league can contain multiple users.
- Roles should support future ownership transfer.

### Roles

```txt
OWNER
MEMBER
```

---

## Team

Represents a national team.

### Responsibilities

- Team identification
- Match relationships
- Champion prediction relationships
- Player national team relationships

### Main Fields

```txt
id
apiId

name
shortName
isoCode

createdAt
updatedAt
```

### Notes

- Teams are synchronized from the football API.
- `isoCode` should be used for frontend flag rendering.

---

## Match

Represents an official World Cup match.

### Responsibilities

- Official schedule
- Official results
- Match state
- Competition stage

### Main Fields

```txt
id
apiId

homeTeamId
awayTeamId

stage
round

startTime

homeScore
awayScore

winnerTeamId
qualificationType

status
isPredictionAvailable

createdAt
updatedAt
```

### Notes

- The database is the application's source of truth.
- Match data is synchronized from the football API.
- Dates should be stored in UTC timezone.
- Match locks are calculated dynamically from `startTime`.
- `isPredictionAvailable` indicates whether the match is open for user predictions (e.g. knockout fixtures only after official bracket confirmation).

---

## Prediction

Represents a user prediction for a specific match.

### Responsibilities

- Store predicted scores
- Store knockout advancing team and qualification method
- Store calculated points
- Support rankings and tie-breakers

### Main Fields

```txt
id

userId
matchId

homeScorePrediction
awayScorePrediction

advancingTeamId
qualificationType

exactScorePoints
outcomePoints
qualificationTypePoints

totalPoints

createdAt
updatedAt
```

### Notes

- Only one prediction per user per match is allowed.
- Prediction updates overwrite previous predictions.
- Prediction timestamps are used for ranking tie-breakers.
- Match predictions are locked dynamically using match start time.
- `advancingTeamId` is required when a knockout prediction is a draw.
- Point fields are recalculated when official results change.

### Scoring Field Mapping

| Field | Business rule |
|-------|---------------|
| `exactScorePoints` | Exact score = 5 points |
| `outcomePoints` | Correct outcome / winner = 3 points |
| `qualificationTypePoints` | Correct qualification method = 2 points |
| `totalPoints` | Sum of the above for this prediction |

### Unique Constraints

```txt
unique(userId, matchId)
```

---

# Relationships

## User ↔ League

Relationship:
```txt
many-to-many
```

Through:
```txt
LeagueMember
```

---

## User ↔ Prediction

Relationship:
```txt
one-to-many
```

---

## Match ↔ Prediction

Relationship:
```txt
one-to-many
```

---

## Team ↔ Match

Relationships:
```txt
homeTeam
awayTeam
winnerTeam
```

---

## Team ↔ User

Relationships:
```txt
championPrediction
```

---

## Player ↔ User

Relationships:
```txt
topScorerPrediction
```

---

## Player ↔ Team

Relationship:
```txt
many-to-one
```

Each player belongs to one national team.

---

# Enums

## MatchStage

```txt
GROUP
ROUND_32
ROUND_16
QUARTER_FINAL
SEMI_FINAL
THIRD_PLACE
FINAL
```

---

## MatchStatus

```txt
SCHEDULED
LIVE
FINISHED
```

---

## QualificationType

```txt
REGULAR_TIME
EXTRA_TIME
PENALTIES
```

---

## LeagueRole

```txt
OWNER
MEMBER
```

---

# Ranking Strategy

## Ranking Calculation

- Rankings are calculated dynamically from stored prediction points.
- Prediction points are stored per prediction in the database.
- Champion and top scorer points are included in total user points.
- Rankings automatically reflect official result updates.

## Tie-Breakers

Tie-break order:

1. Total points
2. Most exact score predictions (`exactScorePoints > 0` count)
3. Most correct outcome predictions (`outcomePoints > 0` count)
4. Earliest prediction update timestamp

---

# Group Stage Strategy

## MVP Behavior

- Group standings are **not** stored in the database.
- Group standings may be calculated dynamically from predictions for **display only**.
- Knockout matches are synced from the API when officially available.
- `isPredictionAvailable` controls whether users can submit predictions.

## Deferred (Later Phase)

- Group-stage qualification bonus scoring
- Best third-placed team calculation from predictions
- Hypothetical knockout bracket generation

---

# Player Data Strategy

## MVP Seeding

- Players are seeded manually via migration or seed script.
- Include main expected World Cup players per qualified nation.
- `apiId` can be left null until a player API is integrated later.

## Not Required for MVP

- Full player API synchronization
- Player statistics or performance data
- Club or domestic league relationships

---

# Synchronization Strategy

## Football API

The football API is responsible for:
- Teams
- Matches
- Official results
- Match status updates
- Knockout fixture availability (bracket confirmation)

## Synchronization Rules

- External API data is normalized before persistence.
- Raw API payloads are not stored.
- Synchronization should run automatically using scheduled jobs.
- When the API publishes knockout fixtures, `isPredictionAvailable` is set accordingly.

Recommended:
```txt
every 5 minutes
```

---

# Account Deletion Strategy

## Deletion Type

The MVP uses hard delete behavior.

When a user deletes an account:
- Predictions are removed
- League memberships are removed
- Ranking participation is removed
- Historical progress is removed

---

# Official League Strategy

Official leagues:
- are stored normally in the League table
- use `isOfficial = true`
- automatically receive users during onboarding

Examples:
- Global League
- Brazil Fans League
- Argentina Fans League

---

# Frontend Language Strategy

## Internal Language

The internal codebase must use English:
- database models
- routes
- variables
- documentation
- API naming

## Frontend MVP Language

The MVP user interface should use Brazilian Portuguese.
