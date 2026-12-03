import { supabase } from '@/lib/supabase';
import {
  CatalogBundle,
  CatalogBundleSchema,
  CatalogMetadata,
  CatalogMetadataSchema,
} from './schemas';

export async function fetchRemoteCatalogMetadata(): Promise<CatalogMetadata> {
  const { data, error } = await supabase
    .from('catalog_metadata')
    .select('id, version, content_hash, updated_at')
    .eq('id', 1)
    .single();

  if (error) {
    throw new Error(`Erro ao consultar catalog_metadata: ${error.message}`);
  }

  return CatalogMetadataSchema.parse(data);
}

export async function fetchFullCatalogBundle(): Promise<CatalogBundle> {
  const [
    metadataRes,
    playersRes,
    stintsRes,
    careerStatsRes,
    seasonStatsRes,
    honorsRes,
    metricsRes,
    benchmarksRes,
    duelsRes,
  ] = await Promise.all([
    supabase.from('catalog_metadata').select('*').eq('id', 1).single(),
    supabase.from('players').select('*').order('name', { ascending: true }),
    supabase.from('player_club_stints').select('*'),
    supabase
      .from('player_career_stats')
      .select('*')
      .eq('competition', 'ALL_OFFICIAL'),
    supabase
      .from('player_season_stats')
      .select('*')
      .eq('competition', 'ALL_OFFICIAL'),
    supabase.from('player_honors').select('*'),
    supabase.from('metric_definitions').select('*'),
    supabase.from('position_metric_benchmarks').select('*'),
    supabase
      .from('curated_duels')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true }),
  ]);

  const errors = [
    metadataRes.error,
    playersRes.error,
    stintsRes.error,
    careerStatsRes.error,
    seasonStatsRes.error,
    honorsRes.error,
    metricsRes.error,
    benchmarksRes.error,
    duelsRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    throw new Error(`Falha ao baixar bundle do catálogo: ${errors[0]?.message}`);
  }

  const rawBundle = {
    metadata: metadataRes.data,
    players: playersRes.data ?? [],
    stints: stintsRes.data ?? [],
    careerStats: careerStatsRes.data ?? [],
    seasonStats: seasonStatsRes.data ?? [],
    honors: honorsRes.data ?? [],
    metricDefinitions: metricsRes.data ?? [],
    benchmarks: benchmarksRes.data ?? [],
    curatedDuels: duelsRes.data ?? [],
  };

  return CatalogBundleSchema.parse(rawBundle);
}