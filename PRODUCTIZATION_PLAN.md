# World Cup Prediction Productization Plan

## 1. Current Scope

The current demo already covers:

- Match selection
- Formation selection
- Manual lineup arrangement
- Match simulation
- Timeline events
- Match statistics
- Poster generation

It is not production-ready yet because team/player data, tactical data, prediction logic, data refresh, model routing, analytics, and deployment are still mostly local or simulated.

## 2. Interaction Strategy

### User Segmentation

The product should not ask users to choose "entertainment mode" or "professional mode" upfront. That adds friction.

Instead, infer user intent from lineup behavior:

- Casual user:
  - Finishes lineup quickly
  - Makes fewer edits
  - Likely wants a fast, entertaining result

- Professional user:
  - Spends longer arranging lineup
  - Repeatedly changes positions or players
  - Likely wants a longer tactical explanation

### First Rule Version

Current implemented rule:

- Professional mode if:
  - lineup time >= 90 seconds, or
  - lineup edit count >= 18, or
  - edit frequency >= 0.28 edits/second

- Otherwise:
  - Casual mode

These thresholds should be adjusted after event data is collected.

### Output Difference

Casual mode:

- Shorter match interpretation
- Lighter tone
- Emphasis on entertainment and sharing

Professional mode:

- Longer tactical analysis
- More data interpretation
- Explains possession, passes, shots, cards, tempo, MVP rationale

## 3. Data Model Needed for Production

Minimum database tables:

- teams
  - id
  - provider_team_id
  - name
  - country_code
  - flag
  - fifa_ranking
  - default_style

- players
  - id
  - provider_player_id
  - team_id
  - name
  - position
  - age
  - club
  - rating
  - status

- fixtures
  - id
  - provider_fixture_id
  - home_team_id
  - away_team_id
  - competition
  - stage
  - kickoff_at
  - venue

- team_squads
  - team_id
  - player_id
  - competition
  - season
  - shirt_number

- tactical_profiles
  - team_id
  - formation
  - style_summary
  - build_up
  - pressing
  - defensive_line
  - transition_style

- predictions
  - fixture_id
  - home_win_probability
  - draw_probability
  - away_win_probability
  - main_score
  - alternative_scores
  - expected_goals
  - generated_at
  - provider

- user_prediction_sessions
  - id
  - fixture_id
  - lineup_duration_seconds
  - lineup_edit_count
  - inferred_mode
  - created_at

## 4. Data Source Candidates

### Sportmonks

Best fit for the first production version.

Relevant capabilities from its documentation:

- Fixtures
- Statistics
- Teams
- Players
- Team Squads
- Match Facts
- Team Rankings
- Expected xG
- Premium Expected Lineups
- Predictions

Use it for:

- team list
- player list
- squads
- fixtures
- predictions
- expected lineups
- xG and match statistics

Reference:

- https://docs.sportmonks.com/v3
- https://docs.sportmonks.com/v3/endpoints-and-entities/endpoints
- https://www.sportmonks.com/football-api/football-predictions-api/

### football-data.org

Good for simpler fixtures, competitions, teams, and standings.

Less suitable if the product needs lineups, tactical explanation, injuries, or prediction probabilities.

Reference:

- https://www.football-data.org/documentation/quickstart

### API-Football

Candidate alternative to Sportmonks. Needs direct commercial validation for:

- national team coverage
- World Cup coverage
- predictions
- injuries
- lineups
- squad depth

Reference:

- https://www.api-football.com/documentation-v3

### StatsBomb / Wyscout / Opta / Sportradar

Better for advanced tactical and event data, but cost and licensing complexity are higher.

Use only if the product proves professional-analysis demand.

## 5. Model and Generation Architecture

Production flow:

1. User enters World Cup prediction entry.
2. User selects fixture or two teams.
3. User arranges lineup.
4. Frontend records lineup behavior.
5. Backend infers casual/pro mode.
6. Backend fetches cached football data.
7. Prediction provider or internal model returns score probabilities.
8. LLM formats the final output.
9. Result is saved for analytics and replay.

Recommended split:

- Sports data API:
  - facts, squads, fixtures, lineups, statistics

- Prediction model/API:
  - score probability, win/draw/loss probability, xG

- LLM:
  - match process
  - entertainment explanation
  - professional rationale
  - MVP explanation

Do not let the LLM invent facts. Feed it structured facts and require it to say "unknown" when a field is missing.

## 6. Deployment Path

Recommended stack for this project:

- Frontend:
  - Vite + React
  - Deploy to Vercel

- Backend:
  - Vercel serverless functions first
  - Move to Node service later if API calls, caching, or scheduled jobs grow

- Database:
  - Supabase Postgres for first production version
  - Tables listed above

- Scheduled jobs:
  - Pull fixtures, squads, injuries, rankings, prediction data daily
  - Pull closer-to-match data more frequently on match day

- Secrets:
  - Store provider API keys in environment variables
  - Never expose API keys in frontend code

## 7. Release Plan

### Phase 1: Production-shaped MVP

- Keep current UI
- Add casual/pro output mode
- Add analytics events
- Replace hardcoded team list with database data
- Add provider API adapter
- Deploy frontend and API

### Phase 2: Data-backed Prediction

- Add fixture selection
- Add real squads
- Add cached prediction probabilities
- Add generated rationale based on provider facts

### Phase 3: Professional Analysis

- Add tactical profiles
- Add expected lineups
- Add recent form
- Add head-to-head records
- Add injury/suspension impact

### Phase 4: Growth

- Add share cards
- Add replay links
- Add popular fixtures
- Add prediction history

## 8. Non-negotiable Risks

- Do not position the output as betting advice.
- Do not display odds/value bets in the first product version.
- Do not fabricate player status, injuries, or official squad facts.
- Keep a visible disclaimer: predictions are for entertainment and pre-match discussion only.
- Keep provider data cached and traceable, with generated_at and provider fields.
