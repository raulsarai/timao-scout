import { z } from 'zod';

export const PositionSchema = z.enum(['GK', 'DF', 'MF', 'FW']);
export const ComparisonScaleSchema = z.enum(['absolute', 'perMatch', 'per90']);
export const ScopeSelectionSchema = z.union([
  z.literal('career'),
  z.number().int().min(1910).max(2030),
]);

export const PlayerSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1),
  name: z.string().min(1),
  nickname: z.string().nullable(),
  shirt_number: z.number().int().nullable(),
  position: PositionSchema,
  detailed_position: z.string().nullable(),
  is_current: z.boolean(),
  bio_short: z.string().nullable(),
  created_at: z.string(),
});

export const PlayerStintSchema = z.object({
  id: z.string().uuid(),
  player_id: z.string().uuid(),
  start_year: z.number().int(),
  end_year: z.number().int().nullable(),
  is_active: z.boolean(),
});

export const PlayerHonorSchema = z.object({
  id: z.string().uuid(),
  player_id: z.string().uuid(),
  title: z.string().min(1),
  year: z.number().int(),
  competition: z.string().min(1),
});

export const StatRecordSchema = z.object({
  id: z.string().uuid(),
  player_id: z.string().uuid(),
  competition: z.string().default('ALL_OFFICIAL'),
  matches: z.number().int().nonnegative().nullable(),
  minutes: z.number().int().nonnegative().nullable(),
  goals: z.number().int().nonnegative().nullable(),
  assists: z.number().int().nonnegative().nullable(),
  yellow_cards: z.number().int().nonnegative().nullable(),
  red_cards: z.number().int().nonnegative().nullable(),
  goals_conceded: z.number().int().nonnegative().nullable(),
  clean_sheets: z.number().int().nonnegative().nullable(),
  penalties_saved: z.number().int().nonnegative().nullable(),
  penalties_faced: z.number().int().nonnegative().nullable(),
  saves: z.number().int().nonnegative().nullable(),
  hard_saves: z.number().int().nonnegative().nullable(),
  win_rate_pct: z.number().min(0).max(100).nullable(),
  finals_played: z.number().int().nonnegative().nullable(),
  extra_stats: z.record(z.string(), z.number().nullable()).default({}),
  data_completeness: z.enum(['complete', 'partial']),
  source: z.string().min(1),
  source_url: z.string().url().nullable(),
  updated_at: z.string(),
});

export const SeasonStatRecordSchema = StatRecordSchema.extend({
  season: z.number().int(),
});

export const MetricDefinitionSchema = z.object({
  key: z.string(),
  label: z.string(),
  short_label: z.string(),
  unit: z.string().nullable(),
  precision: z.number().int().min(0).max(3),
  tie_tolerance: z.number().nonnegative(),
  higher_is_better: z.boolean(),
  is_individual: z.boolean(),
  is_rate: z.boolean(),
  positions: z.array(PositionSchema),
  min_sample_matches: z.number().int().nonnegative(),
  min_sample_minutes: z.number().int().nonnegative(),
  description: z.string(),
});

export const BenchmarkSchema = z.object({
  scope: z.enum(['career', 'season']),
  scale: ComparisonScaleSchema,
  position: PositionSchema,
  metric_key: z.string(),
  min_val: z.number(),
  max_val: z.number(),
  p95_val: z.number(),
  sample_size: z.number().int().nonnegative(),
});

export const CuratedDuelSchema = z.object({
  id: z.string().uuid(),
  player_a_id: z.string().uuid(),
  player_b_id: z.string().uuid(),
  headline: z.string().min(1),
  category_tags: z.array(z.string()),
  display_order: z.number().int(),
  is_active: z.boolean(),
});

export const CatalogMetadataSchema = z.object({
  id: z.literal(1),
  version: z.number().int().positive(),
  content_hash: z.string().min(1),
  updated_at: z.string(),
});

export const CatalogBundleSchema = z.object({
  metadata: CatalogMetadataSchema,
  players: z.array(PlayerSchema),
  stints: z.array(PlayerStintSchema),
  careerStats: z.array(StatRecordSchema),
  seasonStats: z.array(SeasonStatRecordSchema),
  honors: z.array(PlayerHonorSchema),
  metricDefinitions: z.array(MetricDefinitionSchema),
  benchmarks: z.array(BenchmarkSchema),
  curatedDuels: z.array(CuratedDuelSchema),
});

export type Position = z.infer<typeof PositionSchema>;
export type ComparisonScale = z.infer<typeof ComparisonScaleSchema>;
export type ScopeSelection = z.infer<typeof ScopeSelectionSchema>;
export type Player = z.infer<typeof PlayerSchema>;
export type PlayerStint = z.infer<typeof PlayerStintSchema>;
export type PlayerHonor = z.infer<typeof PlayerHonorSchema>;
export type StatRecord = z.infer<typeof StatRecordSchema>;
export type SeasonStatRecord = z.infer<typeof SeasonStatRecordSchema>;
export type MetricDefinition = z.infer<typeof MetricDefinitionSchema>;
export type Benchmark = z.infer<typeof BenchmarkSchema>;
export type CuratedDuel = z.infer<typeof CuratedDuelSchema>;
export type CatalogMetadata = z.infer<typeof CatalogMetadataSchema>;
export type CatalogBundle = z.infer<typeof CatalogBundleSchema>;