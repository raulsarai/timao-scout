CREATE MATERIALIZED VIEW position_metric_benchmarks AS
WITH base_stats AS (
  SELECT
    'career'::text AS scope,
    p.position,
    s.matches,
    s.minutes,
    s.goals,
    s.assists,
    s.yellow_cards,
    s.goals_conceded,
    s.clean_sheets,
    s.penalties_saved,
    s.saves,
    s.hard_saves,
    s.win_rate_pct,
    s.finals_played
  FROM player_career_stats s
  JOIN players p ON p.id = s.player_id
  WHERE s.competition = 'ALL_OFFICIAL'

  UNION ALL

  SELECT
    'season'::text AS scope,
    p.position,
    s.matches,
    s.minutes,
    s.goals,
    s.assists,
    s.yellow_cards,
    s.goals_conceded,
    s.clean_sheets,
    s.penalties_saved,
    s.saves,
    s.hard_saves,
    s.win_rate_pct,
    s.finals_played
  FROM player_season_stats s
  JOIN players p ON p.id = s.player_id
  WHERE s.competition = 'ALL_OFFICIAL'
),
unpivoted AS (
  SELECT scope, 'absolute'::text AS scale, position, 'matches'::text AS metric_key, matches::numeric AS val FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'minutes', minutes::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'goals', goals::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'assists', assists::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'clean_sheets', clean_sheets::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'goals_conceded', goals_conceded::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'saves', saves::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'hard_saves', hard_saves::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'penalties_saved', penalties_saved::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'win_rate_pct', win_rate_pct::numeric FROM base_stats
  UNION ALL SELECT scope, 'absolute', position, 'finals_played', finals_played::numeric FROM base_stats

  UNION ALL SELECT scope, 'perMatch', position, 'goals_per_match', (goals::numeric / matches) FROM base_stats WHERE matches >= 20 AND goals IS NOT NULL
  UNION ALL SELECT scope, 'perMatch', position, 'assists_per_match', (assists::numeric / matches) FROM base_stats WHERE matches >= 20 AND assists IS NOT NULL
  UNION ALL SELECT scope, 'perMatch', position, 'clean_sheets_pct', ((clean_sheets::numeric / matches) * 100) FROM base_stats WHERE matches >= 20 AND clean_sheets IS NOT NULL
  UNION ALL SELECT scope, 'perMatch', position, 'goals_conceded_per_match', (goals_conceded::numeric / matches) FROM base_stats WHERE matches >= 20 AND goals_conceded IS NOT NULL
  UNION ALL SELECT scope, 'perMatch', position, 'saves_per_match', (saves::numeric / matches) FROM base_stats WHERE matches >= 20 AND saves IS NOT NULL
  UNION ALL SELECT scope, 'perMatch', position, 'yellow_cards_per_match', (yellow_cards::numeric / matches) FROM base_stats WHERE matches >= 20 AND yellow_cards IS NOT NULL

  UNION ALL SELECT scope, 'per90', position, 'goals_per_90', ((goals::numeric / minutes) * 90) FROM base_stats WHERE minutes >= 1800 AND goals IS NOT NULL
  UNION ALL SELECT scope, 'per90', position, 'assists_per_90', ((assists::numeric / minutes) * 90) FROM base_stats WHERE minutes >= 1800 AND assists IS NOT NULL
  UNION ALL SELECT scope, 'per90', position, 'goals_conceded_per_90', ((goals_conceded::numeric / minutes) * 90) FROM base_stats WHERE minutes >= 1800 AND goals_conceded IS NOT NULL
  UNION ALL SELECT scope, 'per90', position, 'saves_per_90', ((saves::numeric / minutes) * 90) FROM base_stats WHERE minutes >= 1800 AND saves IS NOT NULL
)
SELECT
  scope,
  scale,
  position,
  metric_key,
  MIN(val)::numeric AS min_val,
  MAX(val)::numeric AS max_val,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY val)::numeric AS p95_val,
  COUNT(val)::int AS sample_size
FROM unpivoted
WHERE val IS NOT NULL
GROUP BY scope, scale, position, metric_key;

CREATE UNIQUE INDEX idx_position_metric_benchmarks_pk
  ON position_metric_benchmarks (scope, scale, position, metric_key);

CREATE VIEW club_records_view AS
WITH honor_counts AS (
  SELECT player_id, COUNT(*)::int AS total_titles
  FROM player_honors
  GROUP BY player_id
),
ranked_matches AS (
  SELECT 'most_matches'::text AS record_key, p.id AS player_id, p.slug, p.name, p.nickname, p.position, s.matches::numeric AS value
  FROM player_career_stats s
  JOIN players p ON p.id = s.player_id
  WHERE s.competition = 'ALL_OFFICIAL' AND s.matches IS NOT NULL
  ORDER BY s.matches DESC
  LIMIT 1
),
ranked_goals AS (
  SELECT 'top_scorer'::text AS record_key, p.id AS player_id, p.slug, p.name, p.nickname, p.position, s.goals::numeric AS value
  FROM player_career_stats s
  JOIN players p ON p.id = s.player_id
  WHERE s.competition = 'ALL_OFFICIAL' AND s.goals IS NOT NULL
  ORDER BY s.goals DESC
  LIMIT 1
),
ranked_penalties AS (
  SELECT 'most_penalties_saved'::text AS record_key, p.id AS player_id, p.slug, p.name, p.nickname, p.position, s.penalties_saved::numeric AS value
  FROM player_career_stats s
  JOIN players p ON p.id = s.player_id
  WHERE s.competition = 'ALL_OFFICIAL' AND s.penalties_saved IS NOT NULL
  ORDER BY s.penalties_saved DESC
  LIMIT 1
),
ranked_titles AS (
  SELECT 'most_titles'::text AS record_key, p.id AS player_id, p.slug, p.name, p.nickname, p.position, h.total_titles::numeric AS value
  FROM honor_counts h
  JOIN players p ON p.id = h.player_id
  ORDER BY h.total_titles DESC
  LIMIT 1
)
SELECT * FROM ranked_matches
UNION ALL SELECT * FROM ranked_goals
UNION ALL SELECT * FROM ranked_penalties
UNION ALL SELECT * FROM ranked_titles;