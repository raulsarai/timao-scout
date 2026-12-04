UPDATE public.metric_definitions
SET
  label = 'Jogos sem Vazar',
  short_label = 'Sem Vazar'
WHERE key = 'clean_sheets';

UPDATE public.metric_definitions
SET
  label = '% Jogos sem Vazar',
  short_label = '% Sem Vazar'
WHERE key IN ('clean_sheets_pct', 'clean_sheet_rate');

INSERT INTO public.metric_definitions (
  key,
  label,
  short_label,
  unit,
  precision,
  tie_tolerance,
  higher_is_better,
  is_individual,
  is_rate,
  positions,
  min_sample_matches,
  min_sample_minutes,
  description
)
VALUES
  (
    'goal_contributions',
    'Participações em Gols',
    'Part. Gols',
    NULL,
    0,
    0,
    true,
    true,
    false,
    ARRAY['DF', 'MF', 'FW']::text[],
    0,
    0,
    'Soma de gols marcados e assistências distribuídas.'
  ),
  (
    'goal_contributions_per_match',
    'Participações em Gols / Jogo',
    'Part./J',
    NULL,
    2,
    0.01,
    true,
    true,
    true,
    ARRAY['DF', 'MF', 'FW']::text[],
    20,
    0,
    'Média de participações diretas em gols por partida.'
  ),
  (
    'goal_contributions_per_90',
    'Participações em Gols / 90''',
    'Part./90''',
    NULL,
    2,
    0.01,
    true,
    true,
    true,
    ARRAY['DF', 'MF', 'FW']::text[],
    0,
    1800,
    'Média de participações diretas em gols a cada 90 minutos em campo.'
  )
ON CONFLICT (key) DO UPDATE SET
  label = EXCLUDED.label,
  short_label = EXCLUDED.short_label,
  unit = EXCLUDED.unit,
  precision = EXCLUDED.precision,
  tie_tolerance = EXCLUDED.tie_tolerance,
  higher_is_better = EXCLUDED.higher_is_better,
  is_individual = EXCLUDED.is_individual,
  is_rate = EXCLUDED.is_rate,
  positions = EXCLUDED.positions,
  min_sample_matches = EXCLUDED.min_sample_matches,
  min_sample_minutes = EXCLUDED.min_sample_minutes,
  description = EXCLUDED.description;

REFRESH MATERIALIZED VIEW public.position_metric_benchmarks;