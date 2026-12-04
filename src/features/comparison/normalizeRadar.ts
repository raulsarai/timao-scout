import {
  Benchmark,
  ComparisonScale,
  MetricDefinition,
  Position,
  StatRecord,
} from '@/features/catalog/schemas';
import { formatMetricValue } from './formatters';
import { ComparisonMetricRow, POSITION_LABELS, RadarAxis } from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeRadarScore(
  value: number,
  minVal: number,
  maxVal: number,
  higherIsBetter: boolean
): number {
  if (maxVal <= minVal) {
    return 65;
  }

  const ratio = higherIsBetter
    ? ((value - minVal) / (maxVal - minVal)) * 100
    : ((maxVal - value) / (maxVal - minVal)) * 100;

  return Math.round(clamp(ratio, 35, 95));
}

function computeDuelBounds(
  valA: number,
  valB: number,
  higherIsBetter: boolean,
  benchmark?: Benchmark
): { minVal: number; maxVal: number } {
  if (
    benchmark &&
    benchmark.sample_size >= 6 &&
    benchmark.max_val > benchmark.min_val
  ) {
    return {
      minVal: Math.min(benchmark.min_val, valA, valB),
      maxVal: Math.max(benchmark.max_val, valA, valB),
    };
  }

  const lowest = Math.min(valA, valB);
  const highest = Math.max(valA, valB);
  if (highest <= 0) {
    return { minVal: 0, maxVal: 1 };
  }

  if (!higherIsBetter) {
    return {
      minVal: Math.max(0, lowest * 0.8),
      maxVal: highest * 1.35,
    };
  }

  return {
    minVal: 0,
    maxVal: highest * 1.12,
  };
}

interface BuildRadarParams {
  mode: 'same_position' | 'cross_position';
  scale: ComparisonScale;
  isHybridScope: boolean;
  scopeType: 'career' | 'season';
  scopeA: 'career' | number;
  scopeB: 'career' | number;
  position: Position;
  rows: ComparisonMetricRow[];
  allRows: Map<string, ComparisonMetricRow>;
  statsA: StatRecord | null;
  statsB: StatRecord | null;
  titlesA: number;
  titlesB: number;
  metricDefinitions: MetricDefinition[];
  benchmarks: Benchmark[];
  nameA: string;
  nameB: string;
}

interface AxisBlueprint {
  key: string;
  label: string;
  shortLabel: string;
  precision: number;
  unit: string | null;
  higherIsBetter: boolean;
  extract: (stats: StatRecord, titles: number) => number | null;
}

const TARGET_HEX_AXES = 6;

function safeRatio(
  num: number | null,
  den: number | null,
  multiplier: number
): number | null {
  if (num === null || den === null || den === 0) {
    return null;
  }
  return (num / den) * multiplier;
}

function computeGoalContributions(stats: StatRecord): number | null {
  if (stats.goals === null && stats.assists === null) {
    return null;
  }
  return (stats.goals ?? 0) + (stats.assists ?? 0);
}

const BLUEPRINTS: Record<string, AxisBlueprint> = {
  matches: {
    key: 'matches',
    label: 'Jogos',
    shortLabel: 'Jogos',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.matches,
  },
  minutes: {
    key: 'minutes',
    label: 'Minutos',
    shortLabel: 'Minutos',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.minutes,
  },
  minutes_per_match: {
    key: 'minutes_per_match',
    label: 'Minutos / Jogo',
    shortLabel: 'Min./J',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.minutes, s.matches, 1),
  },
  clean_sheets: {
    key: 'clean_sheets',
    label: 'Jogos sem Vazar',
    shortLabel: 'Sem Vazar',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.clean_sheets,
  },
  clean_sheets_pct: {
    key: 'clean_sheets_pct',
    label: '% Jogos sem Vazar',
    shortLabel: '% Sem Vazar',
    precision: 1,
    unit: '%',
    higherIsBetter: true,
    extract: (s) => safeRatio(s.clean_sheets, s.matches, 100),
  },
  goals_conceded: {
    key: 'goals_conceded',
    label: 'Gols Sofridos',
    shortLabel: 'Gols Sof.',
    precision: 0,
    unit: null,
    higherIsBetter: false,
    extract: (s) => s.goals_conceded,
  },
  goals_conceded_per_match: {
    key: 'goals_conceded_per_match',
    label: 'Gols Sofridos / Jogo',
    shortLabel: 'GS/J',
    precision: 2,
    unit: null,
    higherIsBetter: false,
    extract: (s) => safeRatio(s.goals_conceded, s.matches, 1),
  },
  goals_conceded_per_90: {
    key: 'goals_conceded_per_90',
    label: 'Gols Sofridos / 90',
    shortLabel: 'GS/90',
    precision: 2,
    unit: null,
    higherIsBetter: false,
    extract: (s) => safeRatio(s.goals_conceded, s.minutes, 90),
  },
  saves: {
    key: 'saves',
    label: 'Defesas',
    shortLabel: 'Defesas',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.saves,
  },
  saves_per_match: {
    key: 'saves_per_match',
    label: 'Defesas / Jogo',
    shortLabel: 'Def./J',
    precision: 1,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.saves, s.matches, 1),
  },
  saves_per_90: {
    key: 'saves_per_90',
    label: 'Defesas / 90',
    shortLabel: 'Def./90',
    precision: 1,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.saves, s.minutes, 90),
  },
  penalties_saved: {
    key: 'penalties_saved',
    label: 'Pênaltis Defendidos',
    shortLabel: 'Pên. Def.',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.penalties_saved,
  },
  goals: {
    key: 'goals',
    label: 'Gols',
    shortLabel: 'Gols',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.goals,
  },
  goals_per_match: {
    key: 'goals_per_match',
    label: 'Gols / Jogo',
    shortLabel: 'Gols/J',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.goals, s.matches, 1),
  },
  goals_per_90: {
    key: 'goals_per_90',
    label: 'Gols / 90',
    shortLabel: 'Gols/90',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.goals, s.minutes, 90),
  },
  assists: {
    key: 'assists',
    label: 'Assistências',
    shortLabel: 'Assist.',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.assists,
  },
  assists_per_match: {
    key: 'assists_per_match',
    label: 'Assistências / Jogo',
    shortLabel: 'Ass./J',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.assists, s.matches, 1),
  },
  assists_per_90: {
    key: 'assists_per_90',
    label: 'Assistências / 90',
    shortLabel: 'Ass./90',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(s.assists, s.minutes, 90),
  },
  goal_contributions: {
    key: 'goal_contributions',
    label: 'Participações em Gols',
    shortLabel: 'Part. Gols',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => computeGoalContributions(s),
  },
  goal_contributions_per_match: {
    key: 'goal_contributions_per_match',
    label: 'Participações / Jogo',
    shortLabel: 'Part./J',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(computeGoalContributions(s), s.matches, 1),
  },
  goal_contributions_per_90: {
    key: 'goal_contributions_per_90',
    label: 'Participações / 90',
    shortLabel: 'Part./90',
    precision: 2,
    unit: null,
    higherIsBetter: true,
    extract: (s) => safeRatio(computeGoalContributions(s), s.minutes, 90),
  },
  win_rate_pct: {
    key: 'win_rate_pct',
    label: 'Aproveitamento',
    shortLabel: 'Aproveit.',
    precision: 1,
    unit: '%',
    higherIsBetter: true,
    extract: (s) => s.win_rate_pct,
  },
  finals_played: {
    key: 'finals_played',
    label: 'Finais Disputadas',
    shortLabel: 'Finais',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (s) => s.finals_played,
  },
  yellow_cards_per_match: {
    key: 'yellow_cards_per_match',
    label: 'Cartões Amarelos / Jogo',
    shortLabel: 'Cartões/J',
    precision: 2,
    unit: null,
    higherIsBetter: false,
    extract: (s) => safeRatio(s.yellow_cards, s.matches, 1),
  },
  titles: {
    key: 'titles',
    label: 'Quantidade de Títulos',
    shortLabel: 'Títulos',
    precision: 0,
    unit: null,
    higherIsBetter: true,
    extract: (_s, titles) => titles,
  },
};

function getPreferredKeys(
  mode: 'same_position' | 'cross_position',
  position: Position,
  scale: ComparisonScale
): string[] {
  if (mode === 'cross_position') {
    return [
      'matches',
      'minutes',
      'titles',
      'finals_played',
      'win_rate_pct',
      'yellow_cards_per_match',
    ];
  }

  if (position === 'GK') {
    if (scale === 'perMatch') {
      return [
        'matches',
        'clean_sheets_pct',
        'goals_conceded_per_match',
        'saves_per_match',
        'win_rate_pct',
        'titles',
      ];
    }
    if (scale === 'per90') {
      return [
        'minutes',
        'clean_sheets_pct',
        'goals_conceded_per_90',
        'saves_per_90',
        'win_rate_pct',
        'titles',
      ];
    }
    return [
      'matches',
      'clean_sheets',
      'goals_conceded',
      'saves',
      'penalties_saved',
      'titles',
    ];
  }

  if (position === 'DF') {
    if (scale === 'perMatch') {
      return [
        'matches',
        'clean_sheets_pct',
        'goals_per_match',
        'assists_per_match',
        'win_rate_pct',
        'titles',
      ];
    }
    if (scale === 'per90') {
      return [
        'minutes',
        'clean_sheets_pct',
        'goals_per_90',
        'assists_per_90',
        'win_rate_pct',
        'titles',
      ];
    }
    return [
      'matches',
      'clean_sheets',
      'goals',
      'assists',
      'win_rate_pct',
      'titles',
    ];
  }

  if (position === 'MF') {
    if (scale === 'perMatch') {
      return [
        'matches',
        'goals_per_match',
        'assists_per_match',
        'goal_contributions_per_match',
        'win_rate_pct',
        'titles',
      ];
    }
    if (scale === 'per90') {
      return [
        'minutes',
        'goals_per_90',
        'assists_per_90',
        'goal_contributions_per_90',
        'win_rate_pct',
        'titles',
      ];
    }
    return [
      'matches',
      'goals',
      'assists',
      'goal_contributions',
      'win_rate_pct',
      'titles',
    ];
  }

  if (scale === 'perMatch') {
    return [
      'matches',
      'goals_per_match',
      'assists_per_match',
      'goal_contributions_per_match',
      'win_rate_pct',
      'titles',
    ];
  }
  if (scale === 'per90') {
    return [
      'minutes',
      'goals_per_90',
      'assists_per_90',
      'goal_contributions_per_90',
      'win_rate_pct',
      'titles',
    ];
  }
  return [
    'matches',
    'goals',
    'goals_per_match',
    'assists',
    'goal_contributions',
    'titles',
  ];
}

const FALLBACK_KEYS_POOL = [
  'matches',
  'minutes',
  'minutes_per_match',
  'win_rate_pct',
  'titles',
  'finals_played',
  'yellow_cards_per_match',
  'goal_contributions',
  'goals',
  'assists',
  'clean_sheets',
  'clean_sheets_pct',
];

function resolveRadarTitle(params: BuildRadarParams): {
  title: string;
  subtitle?: string;
} {
  if (params.mode === 'cross_position') {
    return {
      title: 'Radar Universal (0–100)',
      subtitle: 'Impacto e eficiência no clube',
    };
  }

  const isBothSeason = params.scopeA !== 'career' && params.scopeB !== 'career';
  if (isBothSeason) {
    return {
      title: `Radar de Temporada (${params.scopeA} x ${params.scopeB})`,
      subtitle: POSITION_LABELS[params.position],
    };
  }

  if (params.scale === 'per90') {
    return {
      title: "Eficiência por 90' (0–100)",
      subtitle: POSITION_LABELS[params.position],
    };
  }

  if (params.scale === 'perMatch') {
    return {
      title: 'Médias por Jogo (0–100)',
      subtitle: POSITION_LABELS[params.position],
    };
  }

  return {
    title: 'Radar Individual (0–100)',
    subtitle: POSITION_LABELS[params.position],
  };
}

export function buildRadar(params: BuildRadarParams): {
  isVisible: boolean;
  hiddenReason: 'cross_position' | 'hybrid_absolute' | 'insufficient_metrics' | null;
  title: string;
  subtitle?: string;
  axes: RadarAxis[];
  accessibilitySummary: string;
} {
  const { title, subtitle } = resolveRadarTitle(params);

  if (params.isHybridScope && params.scale === 'absolute') {
    return {
      isVisible: false,
      hiddenReason: 'hybrid_absolute',
      title,
      subtitle,
      axes: [],
      accessibilitySummary: '',
    };
  }

  if (!params.statsA || !params.statsB) {
    return {
      isVisible: false,
      hiddenReason: 'insufficient_metrics',
      title,
      subtitle,
      axes: [],
      accessibilitySummary: '',
    };
  }

  const axes: RadarAxis[] = [];
  const usedKeys = new Set<string>();
  const preferredKeys = getPreferredKeys(params.mode, params.position, params.scale);
  const candidateKeys = [...preferredKeys, ...FALLBACK_KEYS_POOL];

  for (const key of candidateKeys) {
    if (axes.length >= TARGET_HEX_AXES || usedKeys.has(key)) {
      continue;
    }

    const blueprint = BLUEPRINTS[key];
    if (!blueprint) {
      continue;
    }

    const row = params.allRows.get(key);
    const valA =
      row && row.isComparable && row.rawA !== null
        ? row.rawA
        : blueprint.extract(params.statsA, params.titlesA);
    const valB =
      row && row.isComparable && row.rawB !== null
        ? row.rawB
        : blueprint.extract(params.statsB, params.titlesB);

    if (valA === null || valB === null || Number.isNaN(valA) || Number.isNaN(valB)) {
      continue;
    }

    const benchmark =
      params.mode === 'same_position'
        ? params.benchmarks.find(
            (b) =>
              b.scope === params.scopeType &&
              b.scale === params.scale &&
              b.position === params.position &&
              b.metric_key === key
          )
        : undefined;

    const { minVal, maxVal } = computeDuelBounds(
      valA,
      valB,
      blueprint.higherIsBetter,
      benchmark
    );

    usedKeys.add(key);
    axes.push({
      metricKey: key,
      label: blueprint.label,
      shortLabel: blueprint.shortLabel,
      scoreA: normalizeRadarScore(valA, minVal, maxVal, blueprint.higherIsBetter),
      scoreB: normalizeRadarScore(valB, minVal, maxVal, blueprint.higherIsBetter),
      rawA: valA,
      rawB: valB,
      formattedA: row?.formattedA ?? formatMetricValue(valA, blueprint.precision, blueprint.unit),
      formattedB: row?.formattedB ?? formatMetricValue(valB, blueprint.precision, blueprint.unit),
    });
  }

  if (axes.length < TARGET_HEX_AXES) {
    return {
      isVisible: false,
      hiddenReason: 'insufficient_metrics',
      title,
      subtitle,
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
    title,
    subtitle,
    axes,
    accessibilitySummary: `Radar hexagonal comparando ${params.nameA} e ${params.nameB}. ${summaryParts.join('. ')}.`,
  };
}