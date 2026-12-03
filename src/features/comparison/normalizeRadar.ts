import {
  Benchmark,
  ComparisonScale,
  MetricDefinition,
  Position,
  StatRecord,
} from '@/features/catalog/schemas';
import { ComparisonMetricRow, RadarAxis } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeRadarScore(
  value: number,
  minVal: number,
  maxVal: number,
  higherIsBetter: boolean
): number {
  if (maxVal === minVal) {
    return 50;
  }

  const ratio = higherIsBetter
    ? ((value - minVal) / (maxVal - minVal)) * 100
    : ((maxVal - value) / (maxVal - minVal)) * 100;

  return Math.round(clamp(ratio, 0, 100));
}

interface BuildRadarParams {
  mode: 'same_position' | 'cross_position';
  scale: ComparisonScale;
  isHybridScope: boolean;
  scopeType: 'career' | 'season';
  position: Position;
  rows: ComparisonMetricRow[];
  allRows: Map<string, ComparisonMetricRow>;
  statsA: StatRecord | null;
  statsB: StatRecord | null;
  metricDefinitions: MetricDefinition[];
  benchmarks: Benchmark[];
  nameA: string;
  nameB: string;
}

const TARGET_HEX_AXES = 6;

export function buildRadar(params: BuildRadarParams): {
  isVisible: boolean;
  hiddenReason: 'cross_position' | 'hybrid_absolute' | 'insufficient_metrics' | null;
  axes: RadarAxis[];
  accessibilitySummary: string;
} {
  if (params.mode === 'cross_position') {
    return {
      isVisible: false,
      hiddenReason: 'cross_position',
      axes: [],
      accessibilitySummary: '',
    };
  }

  if (params.isHybridScope && params.scale === 'absolute') {
    return {
      isVisible: false,
      hiddenReason: 'hybrid_absolute',
      axes: [],
      accessibilitySummary: '',
    };
  }

  const defMap = new Map(params.metricDefinitions.map((m) => [m.key, m]));
  const axes: RadarAxis[] = [];
  const usedKeys = new Set<string>();

  const candidateRows: ComparisonMetricRow[] = [
    ...params.rows,
    ...Array.from(params.allRows.values()),
  ];

  const tryAddRow = (row: ComparisonMetricRow) => {
    if (axes.length >= TARGET_HEX_AXES || usedKeys.has(row.metricKey)) {
      return;
    }

    const def = defMap.get(row.metricKey);
    if (!def || !def.is_individual) {
      return;
    }

    if (!def.positions.includes(params.position)) {
      return;
    }

    if (params.scale !== 'absolute' && !def.is_rate) {
      return;
    }

    if (!row.isComparable || row.rawA === null || row.rawB === null) {
      return;
    }

    const benchmark = params.benchmarks.find(
      (b) =>
        b.scope === params.scopeType &&
        b.scale === params.scale &&
        b.position === params.position &&
        b.metric_key === row.metricKey &&
        b.sample_size > 0
    );

    if (!benchmark) {
      return;
    }

    usedKeys.add(row.metricKey);
    axes.push({
      metricKey: row.metricKey,
      label: row.label,
      shortLabel: row.shortLabel,
      scoreA: normalizeRadarScore(
        row.rawA,
        benchmark.min_val,
        benchmark.max_val,
        def.higher_is_better
      ),
      scoreB: normalizeRadarScore(
        row.rawB,
        benchmark.min_val,
        benchmark.max_val,
        def.higher_is_better
      ),
      rawA: row.rawA,
      rawB: row.rawB,
    });
  };

  for (const row of candidateRows) {
    tryAddRow(row);
    if (axes.length === TARGET_HEX_AXES) {
      break;
    }
  }

  if (axes.length < TARGET_HEX_AXES) {
    for (const row of candidateRows) {
      const def = defMap.get(row.metricKey);
      if (
        !def ||
        !def.is_individual ||
        !def.positions.includes(params.position) ||
        !row.isComparable ||
        row.rawA === null ||
        row.rawB === null ||
        usedKeys.has(row.metricKey)
      ) {
        continue;
      }

      const benchmark = params.benchmarks.find(
        (b) =>
          b.position === params.position &&
          b.metric_key === row.metricKey &&
          b.sample_size > 0
      );

      const minVal = benchmark
        ? benchmark.min_val
        : Math.min(row.rawA, row.rawB, 0);
      const maxVal = benchmark
        ? benchmark.max_val
        : Math.max(row.rawA, row.rawB);

      usedKeys.add(row.metricKey);
      axes.push({
        metricKey: row.metricKey,
        label: row.label,
        shortLabel: row.shortLabel,
        scoreA: normalizeRadarScore(row.rawA, minVal, maxVal, def.higher_is_better),
        scoreB: normalizeRadarScore(row.rawB, minVal, maxVal, def.higher_is_better),
        rawA: row.rawA,
        rawB: row.rawB,
      });

      if (axes.length === TARGET_HEX_AXES) {
        break;
      }
    }
  }

  if (axes.length < TARGET_HEX_AXES && params.statsA && params.statsB) {
    const fallbackPairs: {
      key: string;
      label: string;
      shortLabel: string;
      valA: number | null;
      valB: number | null;
      higherIsBetter: boolean;
    }[] = [
      {
        key: 'matches',
        label: 'Jogos',
        shortLabel: 'Jogos',
        valA: params.statsA.matches,
        valB: params.statsB.matches,
        higherIsBetter: true,
      },
      {
        key: 'minutes',
        label: 'Minutos',
        shortLabel: 'Minutos',
        valA: params.statsA.minutes,
        valB: params.statsB.minutes,
        higherIsBetter: true,
      },
      {
        key: 'goals',
        label: 'Gols',
        shortLabel: 'Gols',
        valA: params.statsA.goals,
        valB: params.statsB.goals,
        higherIsBetter: true,
      },
      {
        key: 'assists',
        label: 'Assistências',
        shortLabel: 'Assist.',
        valA: params.statsA.assists,
        valB: params.statsB.assists,
        higherIsBetter: true,
      },
      {
        key: 'clean_sheets',
        label: 'Jogos sem Gol',
        shortLabel: 'Jogos s/ Gol',
        valA: params.statsA.clean_sheets,
        valB: params.statsB.clean_sheets,
        higherIsBetter: true,
      },
      {
        key: 'penalties_saved',
        label: 'Pênaltis Defendidos',
        shortLabel: 'Pênaltis Def.',
        valA: params.statsA.penalties_saved,
        valB: params.statsB.penalties_saved,
        higherIsBetter: true,
      },
      {
        key: 'goals_conceded',
        label: 'Gols Sofridos',
        shortLabel: 'Gols Sof.',
        valA: params.statsA.goals_conceded,
        valB: params.statsB.goals_conceded,
        higherIsBetter: false,
      },
      {
        key: 'yellow_cards',
        label: 'Cartões Amarelos',
        shortLabel: 'Amarelos',
        valA: params.statsA.yellow_cards,
        valB: params.statsB.yellow_cards,
        higherIsBetter: false,
      },
    ];

    for (const item of fallbackPairs) {
      if (
        axes.length >= TARGET_HEX_AXES ||
        usedKeys.has(item.key) ||
        item.valA === null ||
        item.valB === null
      ) {
        continue;
      }

      const minVal = Math.min(item.valA, item.valB, 0);
      const maxVal = Math.max(item.valA, item.valB);

      usedKeys.add(item.key);
      axes.push({
        metricKey: item.key,
        label: item.label,
        shortLabel: item.shortLabel,
        scoreA: normalizeRadarScore(item.valA, minVal, maxVal, item.higherIsBetter),
        scoreB: normalizeRadarScore(item.valB, minVal, maxVal, item.higherIsBetter),
        rawA: item.valA,
        rawB: item.valB,
      });
    }
  }

  if (axes.length < TARGET_HEX_AXES) {
    return {
      isVisible: false,
      hiddenReason: 'insufficient_metrics',
      axes: [],
      accessibilitySummary: '',
    };
  }

  const summaryParts = axes.map((axis) => {
    if (axis.scoreA > axis.scoreB) {
      return `${axis.label}: vantagem para ${params.nameA}`;
    }
    if (axis.scoreB > axis.scoreA) {
      return `${axis.label}: vantagem para ${params.nameB}`;
    }
    return `${axis.label}: empate`;
  });

  return {
    isVisible: true,
    hiddenReason: null,
    axes,
    accessibilitySummary: `Radar hexagonal comparando ${params.nameA} e ${params.nameB}. ${summaryParts.join('. ')}.`,
  };
}