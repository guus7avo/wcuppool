# WCupPool26 - Business Rules

## MVP Scope

The MVP prioritizes, in this order:

1. Authentication
2. Onboarding
3. Match synchronization
4. Match predictions
5. Rankings
6. Leagues

Advanced tournament intelligence is explicitly out of MVP scope and belongs to later phases. See [Later Phases](#later-phases).

---

## Match Predictions

### Prediction Editing

- Users can create and edit predictions until the official match start time.
- Predictions are automatically locked when the match starts.
- Any attempt to edit locked predictions through the API must be rejected.
- Users can update predictions as many times as they want before the match starts.
- The last prediction update timestamp is used for tie-breakers.

### Partial Predictions

- Users are not required to predict every match.
- Missing predictions simply result in missed scoring opportunities.
- The system should notify users about pending predictions.

Example:
- "You have pending predictions for Round 1."

### Match Organization

Matches should be organized by competition stage and round.

Examples:
- Group Stage - Round 1
- Group Stage - Round 2
- Group Stage - Round 3
- Round of 32
- Round of 16
- Quarter-finals
- Semi-finals
- Third Place Match
- Final

Matches inside each round should be ordered by kickoff date and time.

---

## Match Scoring

All match predictions use the same base scoring rules.

### Base Match Points

| Result | Points |
|--------|--------|
| Exact score prediction | 5 |
| Correct outcome / winner prediction | 3 |
| Correct qualification method (extra time or penalties) | 2 |

### Scoring Rules

- Points are cumulative when multiple conditions apply to the same match.
- Exact score and correct outcome are evaluated independently against official results.
- Qualification method points apply only to knockout matches that went to extra time or penalties in reality, and only when the user predicted a draw and selected a qualification method.
- Group stage matches use exact score and correct outcome only. Qualification method points do not apply.

### Examples

**Group stage match (official result: 2-1)**

| User prediction | Exact (5) | Outcome (3) | Method (2) | Total |
|-----------------|-----------|-------------|------------|-------|
| 2-1 | Yes | Yes | — | 8 |
| 3-1 | No | Yes | — | 3 |
| 1-1 | No | No | — | 0 |

**Knockout match (official result: 1-1, winner on penalties)**

| User prediction | Exact (5) | Outcome (3) | Method (2) | Total |
|-----------------|-----------|-------------|------------|-------|
| 1-1 + correct winner + penalties | Yes | Yes | Yes | 10 |
| 2-1 | No | No | — | 0 |

### Tie-Breaker Inputs

Match scoring feeds ranking tie-breakers:

- **Exact score predictions** — count of predictions that earned exact-score points
- **Correct outcome predictions** — count of predictions that earned outcome/winner points

---

## Group Stage Rules

### Group Predictions (MVP)

- Users predict group stage matches using the standard match scoring rules.
- Users do not manually select final group positions.
- Users do not manually select best third-placed teams.
- The system does not generate hypothetical knockout brackets from predicted group standings.

### Group Tables (Display Only)

- Group standings tables can be derived dynamically from user predictions for display purposes.
- Derived group tables are informational only during the group stage.
- Derived standings do not unlock knockout predictions before official qualification is confirmed.

### Knockout Availability

- Knockout stage matches are only available for prediction after official qualification and bracket definition are confirmed by the external API.
- The football API is the source of truth for which knockout fixtures exist and which teams play.

### Group-Stage Qualification Scoring (Later Phase)

- Bonus points for correctly predicted qualified teams, final positions, and perfect group predictions are **not** part of the MVP.
- Group-stage qualification validation and scoring run only after official qualification is finalized.
- See [Later Phases](#later-phases).

---

## Knockout Stage Rules

### Knockout Predictions

- Users predict the regular match score.
- If the predicted score is a draw, the system must require the user to select the advancing team and qualification method.

Available options:
- Team A wins in extra time
- Team A wins on penalties
- Team B wins in extra time
- Team B wins on penalties

- Predictions cannot be saved without selecting one of these options when the score prediction is a draw.

### Knockout Scoring

Knockout matches use the [base match scoring rules](#base-match-points):

- Exact score prediction = 5 points
- Correct outcome / advancing team = 3 points
- Correct qualification method (extra time or penalties) = 2 points

---

## Champion Prediction Rules

- Users must select a World Cup champion prediction.
- Champion predictions are made before the tournament starts.

### Champion Prediction Editing

- Users can freely edit champion predictions until the official tournament start time.
- After the tournament starts, champion predictions become permanently locked.
- Users who register after the tournament has started must submit an initial champion prediction during onboarding.
- Champion predictions submitted after tournament start become immediately locked after submission.

### Champion Prediction Scoring

- Correct champion prediction = 20 points

---

## Top Scorer Prediction Rules

- Users must select one top scorer prediction from the platform player list.
- Users select players through autocomplete/search. Free-text entry is not allowed.
- Top scorer predictions are made before the tournament starts.

### Player Selection

- The MVP uses a minimal `Player` entity seeded with main World Cup players.
- Player list maintenance is manual for MVP (no full player API integration required).
- The MVP does not require player statistics, clubs, leagues, or historical data.

### Top Scorer Prediction Editing

- Users can freely edit top scorer predictions until the official tournament start time.
- After the tournament starts, top scorer predictions become permanently locked.
- Users who register after the tournament has started must submit an initial top scorer prediction during onboarding.
- Top scorer predictions submitted after tournament start become immediately locked after submission.

### Top Scorer Prediction Scoring

- Correct top scorer prediction = 10 points

---

## League Rules

### League Types

The platform supports:
- Public leagues
- Private leagues
- Official system leagues

### Public Leagues

- Public leagues are searchable and joinable by all users.

### Private Leagues

- Private leagues are accessible only through invite codes.
- Private leagues do not appear in public search results.

### Official Leagues

The platform automatically creates official leagues.

Examples:
- Global League
- National Team Fan Leagues

Examples:
- Brazil Fans League
- Argentina Fans League
- France Fans League

### Automatic League Participation

During onboarding, users must select:
- Username
- World Cup champion prediction (team)
- Top scorer prediction (player from autocomplete)

After onboarding:
- Users are automatically added to the Global League
- Users are automatically added to the fan league related to their selected champion prediction

### League Ownership

- League creators are considered league owners.
- League owners cannot leave their leagues unless ownership is transferred.
- Users can leave and rejoin non-official leagues freely.

### League Limits

- Users can create unlimited leagues.
- Users can join unlimited leagues.
- League names must be unique across the platform.

### League Codes

Private league codes use short uppercase alphanumeric formats.

Example:
- ABCD123

---

## Ranking Rules

### Ranking Types

The platform supports:
- Global rankings
- League rankings

### Ranking Calculation

- Rankings are automatically recalculated whenever official match results are updated.
- Rankings always reflect the latest official results.
- Total points include match predictions, champion prediction, and top scorer prediction.

### Ranking Tie-Breakers

Tie-breakers follow this order:

1. Total points
2. Most exact score predictions
3. Most correct outcome predictions
4. Earliest last prediction update timestamp

Explanation:
- Users who finalized their predictions earlier receive advantage in tie-break scenarios.
- Updating a prediction changes the prediction timestamp.

---

## Account Rules

### Authentication

- Authentication uses Google social login only.
- Email confirmation is not required.

### Username Rules

- Usernames must be unique.
- Users can change their usernames.

### Account Deletion

Users can permanently delete their accounts.

When an account is deleted:
- Predictions are permanently removed
- Rankings are permanently removed
- League participation is permanently removed
- Historical points are permanently removed

If the user creates a new account later:
- Previous progress is not restored
- Rankings and points start from zero

---

## Validation Rules

### Prediction Validation

- Locked matches cannot receive new predictions or edits.
- Knockout draw predictions require advancing team and qualification method selection.
- Predictions must contain valid score values.
- Knockout matches are not available for prediction until officially confirmed by the API.

### League Validation

- Private leagues require valid invite codes.
- Official leagues cannot be left by users.
- Duplicate league names are not allowed.

### Top Scorer Validation

- Top scorer predictions must reference a valid `Player` record.
- Free-text player names are rejected.

### System Behavior

- Match schedules and official results are automatically synchronized through a football API.
- Match dates should be stored in UTC timezone.
- Frontend applications are responsible for local timezone conversion.

---

## Later Phases

The following features are intentionally deferred beyond the MVP:

### Advanced Group-Stage Intelligence

- Bonus scoring for correctly predicted qualified teams
- Bonus scoring for correctly predicted final group positions
- Perfect group prediction bonuses
- Group-stage qualification validation against official results

### Best Third-Placed Teams Logic

- Automatic determination of best third-placed teams from user predictions
- Hypothetical knockout bracket generation from predicted standings
- Hardcoded FIFA third-place combination rules

### Rationale

These features add significant complexity and depend on tournament-format assumptions that may change. The MVP delivers a complete competitive experience through match predictions, champion/top scorer picks, rankings, and leagues without them.
