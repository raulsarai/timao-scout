import {
  Benchmark,
  ComparisonScale,
  MetricDefinition,
  ScopeSelection,
  StatRecord,
} from '@/features/catalog/schemas';
import { evaluateDeterministicBadges } from './deterministicBadges';
import {
  buildCrossPositionSentence,
  buildSamePositionSentence,
} from './deterministicSummary';
import {
  formatMetricDiff,
  formatMetricValue,
  roundTo,
} from './formatters';
import { buildRadar } from './normalizeRadar';
import {
  ComparisonInput,
  ComparisonMetricRow,
  ComparisonResult,
  DuplicatePlayerComparisonError,
  HEADLINE_METRIC_KEYS,
  PlayerWithCatalogData,
} from './types';

function normalizeMetricLabels(def: MetricDefinition): {
  label: string;
  shortLabel: string;
} {
  if (def.key === 'clean_sheets') {
    return {
      label: 'Jogos sem Vazar',
      shortLabel: 'Sem Vazar',
    };
  }
  if (def.key === 'clean_sheets_pct' || def.key === 'clean_sheet_rate') {
    return {
      label: '% Jogos sem Vazar',
      shortLabel: '% Sem Vazar',
    };
  }
  return {
    label: def.label,
    shortLabel: def.short_label,
  };
}

function resolveStatsForScope(
  playerData: PlayerWithCatalogData,
  scope: ScopeSelection
): StatRecord | null {
  if (scope === 'career') {
    return playerData.careerStats;
  }

  const seasonRecord = playerData.seasonStats.find(
    (s) => s.season === scope && s.competition === 'ALL_OFFICIAL'
  );

  return seasonRecord ?? null;
}

function extractRawMetricValue(
  stats: StatRecord | null,
  metricKey: string
): { value: number | null; nullReason: 'no_history' | 'no_minutes' | null } {
  if (!stats) {
    return { value: null, nullReason: 'no_history' };
  }

  const safeDiv = (
    num: number | null,
    den: number | null,
    multiplier: number,
    isMinutes: boolean
  ): { value: number | null; nullReason: 'no_history' | 'no_minutes' | null } => {
    if (den === null || den === 0) {
      return { value: null, nullReason: isMinutes ? 'no_minutes' : 'no_history' };
    }
    if (num === null) {
      return { value: null, nullReason: 'no_history' };
    }
    return { value: (num / den) * multiplier, nullReason: null };
  };

  const goalContributions =
    stats.goals === null && stats.assists === null
      ? null
      : (stats.goals ?? 0) + (stats.assists ?? 0);

  switch (metricKey) {
    case 'matches':
      return { value: stats.matches, nullReason: stats.matches === null ? 'no_history' : null };
    case 'minutes':
      return { value: stats.minutes, nullReason: stats.minutes === null ? 'no_minutes' : null };
    case 'goals':
      return { value: stats.goals, nullReason: stats.goals === null ? 'no_history' : null };
    case 'assists':
      return { value: stats.assists, nullReason: stats.assists === null ? 'no_history' : null };
    case 'goal_contributions':
      return { value: goalContributions, nullReason: goalContributions === null ? 'no_history' : null };
    case 'clean_sheets':
      return { value: stats.clean_sheets, nullReason: stats.clean_sheets === null ? 'no_history' : null };
    case 'goals_conceded':
      return { value: stats.goals_conceded, nullReason: stats.goals_conceded === null ? 'no_history' : null };
    case 'saves':
      return { value: stats.saves, nullReason: stats.saves === null ? 'no_history' : null };
    case 'hard_saves':
      return { value: stats.hard_saves, nullReason: stats.hard_saves === null ? 'no_history' : null };
    case 'penalties_saved':
      return { value: stats.penalties_saved, nullReason: stats.penalties_saved === null ? 'no_history' : null };
    case 'win_rate_pct':
      return { value: stats.win_rate_pct, nullReason: stats.win_rate_pct === null ? 'no_history' : null };
    case 'finals_played':
      return { value: stats.finals_played, nullReason: stats.finals_played === null ? 'no_history' : null };
    case 'goals_per_match':
      return safeDiv(stats.goals, stats.matches, 1, false);
    case 'assists_per_match':
      return safeDiv(stats.assists, stats.matches, 1, false);
    case 'goal_contributions_per_match':
      return safeDiv(goalContributions, stats.matches, 1, false);
    case 'clean_sheets_pct':
      return safeDiv(stats.clean_sheets, stats.matches, 100, false);
    case 'goals_conceded_per_match':
      return safeDiv(stats.goals_conceded, stats.matches, 1, false);
    case 'saves_per_match':
      return safeDiv(stats.saves, stats.matches, 1, false);
    case 'yellow_cards_per_match':
      return safeDiv(stats.yellow_cards, stats.matches, 1, false);
    case 'goals_per_90':
      return safeDiv(stats.goals, stats.minutes, 90, true);
    case 'assists_per_90':
      return safeDiv(stats.assists, stats.minutes, 90, true);
    case 'goal_contributions_per_90':
      return safeDiv(goalContributions, stats.minutes, 90, true);
    case 'goals_conceded_per_90':
      return safeDiv(stats.goals_conceded, stats.minutes, 90, true);
    case 'saves_per_90':
      return safeDiv(stats.saves, stats.minutes, 90, true);
    default: {
      const extraVal = stats.extra_stats[metricKey] ?? null;
      return { value: extraVal, nullReason: extraVal === null ? 'no_history' : null };
    }
  }
}

function buildMetricRow(params: {
  def: MetricDefinition;
  statsA: StatRecord | null;
  statsB: StatRecord | null;
  benchmark: Benchmark | undefined;
  isHybridScope: boolean;
  contextLabel?: string;
}): ComparisonMetricRow {
  const { def, statsA, statsB, benchmark, isHybridScope, contextLabel } = params;
  const { label, shortLabel } = normalizeMetricLabels(def);
  const extractedA = extractRawMetricValue(statsA, def.key);
  const extractedB = extractRawMetricValue(statsB, def.key);

  const rawA = extractedA.value;
  const rawB = extractedB.value;
  const roundedA = rawA !== null ? roundTo(rawA, def.precision) : null;
  const roundedB = rawB !== null ? roundTo(rawB, def.precision) : null;
  const isComparable = roundedA !== null && roundedB !== null;

  let winner: 'A' | 'B' | 'tie' | null = null;
  if (isComparable && roundedA !== null && roundedB !== null) {
    if (Math.abs(roundedA - roundedB) <= def.tie_tolerance) {
      winner = 'tie';
    } else if (def.higher_is_better) {
      winner = roundedA > roundedB ? 'A' : 'B';
    } else {
      winner = roundedA < roundedB ? 'A' : 'B';
    }
  }

  let barWidthA: number | null = null;
  let barWidthB: number | null = null;
  const hasValidBenchmark = Boolean(benchmark && !isHybridScope && benchmark.max_val > 0);
  const benchmarkMissing = !hasValidBenchmark;

  if (isComparable && rawA !== null && rawB !== null) {
    const ceiling =
      hasValidBenchmark && benchmark
        ? Math.max(benchmark.max_val, rawA, rawB)
        : Math.max(rawA, rawB);

    if (ceiling > 0) {
      barWidthA = Math.min(100, Math.round((rawA / ceiling) * 100));
      barWidthB = Math.min(100, Math.round((rawB / ceiling) * 100));
    } else {
      barWidthA = 0;
      barWidthB = 0;
    }
  }

  return {
    metricKey: def.key,
    label,
    shortLabel,
    unit: def.unit,
    rawA,
    rawB,
    roundedA,
    roundedB,
    formattedA: formatMetricValue(roundedA, def.precision, def.unit),
    formattedB: formatMetricValue(roundedB, def.precision, def.unit),
    formattedDiff: formatMetricDiff(roundedA, roundedB, def.precision, def.unit),
    winner,
    isComparable,
    nullReasonA: extractedA.nullReason,
    nullReasonB: extractedB.nullReason,
    barWidthA,
    barWidthB,
    higherIsBetter: def.higher_is_better,
    benchmarkMissing,
    contextLabel,
  };
}

function selectMetricsForScale(
  metricDefinitions: MetricDefinition[],
  position: string,
  scale: ComparisonScale
): MetricDefinition[] {
  return metricDefinitions.filter((def) => {
    if (!def.positions.includes(position as 'GK' | 'DF' | 'MF' | 'FW')) {
      return false;
    }
    if (scale === 'absolute') {
      return !def.is_rate || def.key === 'win_rate_pct';
    }
    if (scale === 'perMatch') {
      return (
        def.key.endsWith('_per_match') ||
        def.key === 'clean_sheets_pct' ||
        def.key === 'win_rate_pct'
      );
    }
    return def.key.endsWith('_per_90');
  });
}

export function buildComparison(input: ComparisonInput): ComparisonResult {
  const { playerA, playerB, scale, scopeA, scopeB, metricDefinitions, benchmarks } = input;

  if (playerA.player.id === playerB.player.id) {
    throw new DuplicatePlayerComparisonError(playerA.player.id);
  }

  const statsA = resolveStatsForScope(playerA, scopeA);
  const statsB = resolveStatsForScope(playerB, scopeB);
  const titlesCountA = playerA.honors.length;
  const titlesCountB = playerB.honors.length;

  const mode =
    playerA.player.position === playerB.player.position
      ? 'same_position'
      : 'cross_position';

  const isHybridScope = (scopeA === 'career') !== (scopeB === 'career');
  const scopeType: 'career' | 'season' =
    scopeA === 'career' && scopeB === 'career' ? 'career' : 'season';

  let sampleWarning: string | null = null;
  if (scale === 'perMatch') {
    if ((statsA?.matches ?? 0) < 20 || (statsB?.matches ?? 0) < 20) {
      sampleWarning = 'Amostra pequena: comparação indicativa';
    }
  } else if (scale === 'per90') {
    if ((statsA?.minutes ?? 0) < 1800 || (statsB?.minutes ?? 0) < 1800) {
      sampleWarning = 'Amostra mín.: 1.800 min';
    }
  }

  const allRowsMap = new Map<string, ComparisonMetricRow>();
  for (const def of metricDefinitions) {
    const benchmark = benchmarks.find(
      (b) =>
        b.scope === scopeType &&
        b.scale === scale &&
        b.position === playerA.player.position &&
        b.metric_key === def.key
    );
    allRowsMap.set(
      def.key,
      buildMetricRow({
        def,
        statsA,
        statsB,
        benchmark,
        isHybridScope,
      })
    );
  }

  const scaleMetrics = selectMetricsForScale(
    metricDefinitions,
    playerA.player.position,
    scale
  );

  const headToHeadRows = scaleMetrics
    .map((def) => allRowsMap.get(def.key))
    .filter((row): row is ComparisonMetricRow => Boolean(row));

  const headlineKeys = HEADLINE_METRIC_KEYS[playerA.player.position];
  const headlineMetrics = headlineKeys
    .map((key) => allRowsMap.get(key))
    .filter((row): row is ComparisonMetricRow => Boolean(row));

  const nameA = playerA.player.nickname ?? playerA.player.name;
  const nameB = playerB.player.nickname ?? playerB.player.name;

  const radar = buildRadar({
    mode,
    scale,
    isHybridScope,
    scopeType,
    scopeA,
    scopeB,
    position: playerA.player.position,
    rows: headToHeadRows,
    allRows: allRowsMap,
    statsA,
    statsB,
    titlesA: titlesCountA,
    titlesB: titlesCountB,
    metricDefinitions,
    benchmarks,
    nameA,
    nameB,
  });

  const deterministicSentence =
    mode === 'same_position'
      ? buildSamePositionSentence(nameA, nameB, headToHeadRows, metricDefinitions)
      : buildCrossPositionSentence(
          nameA,
          playerA.player.position,
          nameB,
          playerB.player.position
        );

  let crossPositionData: ComparisonResult['crossPositionData'] = null;
  if (mode === 'cross_position') {
    const roleMetricsA = selectMetricsForScale(
      metricDefinitions,
      playerA.player.position,
      'absolute'
    ).filter((def) => def.is_individual);

    const roleMetricsB = selectMetricsForScale(
      metricDefinitions,
      playerB.player.position,
      'absolute'
    ).filter((def) => def.is_individual);

    const winRateDef = metricDefinitions.find((m) => m.key === 'win_rate_pct');
    const yellowCardsDef = metricDefinitions.find((m) => m.key === 'yellow_cards_per_match');

    const universalRows: ComparisonMetricRow[] = [];
    if (winRateDef) {
      universalRows.push(
        buildMetricRow({
          def: winRateDef,
          statsA,
          statsB,
          benchmark: undefined,
          isHybridScope: true,
          contextLabel: 'Contexto coletivo',
        })
      );
    }
    if (yellowCardsDef) {
      universalRows.push(
        buildMetricRow({
          def: yellowCardsDef,
          statsA,
          statsB,
          benchmark: undefined,
          isHybridScope: true,
          contextLabel: 'Menor é melhor',
        })
      );
    }

    crossPositionData = {
      clubImpact: {
        matchesA: statsA?.matches ?? null,
        matchesB: statsB?.matches ?? null,
        titlesA: titlesCountA,
        titlesB: titlesCountB,
        finalsA: statsA?.finals_played ?? null,
        finalsB: statsB?.finals_played ?? null,
        winRateA: statsA?.win_rate_pct ?? null,
        winRateB: statsB?.win_rate_pct ?? null,
      },
      roleScoutA: roleMetricsA
        .map((def) => allRowsMap.get(def.key))
        .filter((row): row is ComparisonMetricRow => Boolean(row)),
      roleScoutB: roleMetricsB
        .map((def) => allRowsMap.get(def.key))
        .filter((row): row is ComparisonMetricRow => Boolean(row)),
      roleSummarySentence: deterministicSentence,
      longevityCard: {
        matchesA: statsA?.matches ?? null,
        matchesB: statsB?.matches ?? null,
        minutesA: statsA?.minutes ?? null,
        minutesB: statsB?.minutes ?? null,
      },
      universalRows,
    };
  }

  const badges = evaluateDeterministicBadges({
    positionA: playerA.player.position,
    positionB: playerB.player.position,
    statsA,
    statsB,
    titlesCountA,
    titlesCountB,
    allRows: allRowsMap,
  });

  return {
    mode,
    scale,
    scopeA,
    scopeB,
    isHybridScope,
    showHybridRadarWarning: isHybridScope && scale === 'absolute',
    sampleWarning,
    summary: {
      headlineMetrics,
      deterministicSentence,
    },
    radar,
    headToHeadRows,
    titlesComparison: {
      countA: titlesCountA,
      countB: titlesCountB,
      honorsA: playerA.honors,
      honorsB: playerB.honors,
    },
    crossPositionData,
    badges,
    sources: {
      sourceA: statsA?.source ?? 'Sem registro',
      sourceUrlA: statsA?.source_url ?? null,
      updatedAtA: statsA?.updated_at ?? '',
      completenessA: statsA?.data_completeness ?? 'partial',
      sourceB: statsB?.source ?? 'Sem registro',
      sourceUrlB: statsB?.source_url ?? null,
      updatedAtB: statsB?.updated_at ?? '',
      completenessB: statsB?.data_completeness ?? 'partial',
    },
  };
}