import {
  Benchmark,
  ComparisonScale,
  MetricDefinition,
  Player,
  PlayerHonor,
  PlayerStint,
  Position,
  ScopeSelection,
  SeasonStatRecord,
  StatRecord,
} from '@/features/catalog/schemas';

export class DuplicatePlayerComparisonError extends Error {
  constructor(playerId: string) {
    super(`Não é possível comparar o mesmo jogador (${playerId}) nos dois slots.`);
    this.name = 'DuplicatePlayerComparisonError';
  }
}

export interface PlayerWithCatalogData {
  player: Player;
  stints: PlayerStint[];
  careerStats: StatRecord | null;
  seasonStats: SeasonStatRecord[];
  honors: PlayerHonor[];
}

export interface ComparisonInput {
  playerA: PlayerWithCatalogData;
  playerB: PlayerWithCatalogData;
  scale: ComparisonScale;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  metricDefinitions: MetricDefinition[];
  benchmarks: Benchmark[];
}

export interface ComparisonMetricRow {
  metricKey: string;
  label: string;
  shortLabel: string;
  unit: string | null;
  rawA: number | null;
  rawB: number | null;
  roundedA: number | null;
  roundedB: number | null;
  formattedA: string;
  formattedB: string;
  formattedDiff: string | null;
  winner: 'A' | 'B' | 'tie' | null;
  isComparable: boolean;
  nullReasonA: 'no_history' | 'no_minutes' | null;
  nullReasonB: 'no_history' | 'no_minutes' | null;
  barWidthA: number | null;
  barWidthB: number | null;
  higherIsBetter: boolean;
  benchmarkMissing: boolean;
  contextLabel?: string;
}

export interface RadarAxis {
  metricKey: string;
  label: string;
  shortLabel: string;
  scoreA: number;
  scoreB: number;
  rawA: number;
  rawB: number;
  formattedA: string;
  formattedB: string;
}

export interface DeterministicBadge {
  id: string;
  label: string;
  category: 'individual' | 'clube';
  playerSlot: 'A' | 'B';
  metricKey: string;
  ruleDescription: string;
}

export interface ComparisonResult {
  mode: 'same_position' | 'cross_position';
  scale: ComparisonScale;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  isHybridScope: boolean;
  showHybridRadarWarning: boolean;
  sampleWarning: string | null;
  summary: {
    headlineMetrics: ComparisonMetricRow[];
    deterministicSentence: string;
  };
  radar: {
    isVisible: boolean;
    hiddenReason:
      | 'cross_position'
      | 'hybrid_absolute'
      | 'insufficient_metrics'
      | null;
    title: string;
    subtitle?: string;
    axes: RadarAxis[];
    accessibilitySummary: string;
  };
  headToHeadRows: ComparisonMetricRow[];
  titlesComparison: {
    countA: number;
    countB: number;
    honorsA: PlayerHonor[];
    honorsB: PlayerHonor[];
  };
  crossPositionData:
    | {
        clubImpact: {
          matchesA: number | null;
          matchesB: number | null;
          titlesA: number;
          titlesB: number;
          finalsA: number | null;
          finalsB: number | null;
          winRateA: number | null;
          winRateB: number | null;
        };
        roleScoutA: ComparisonMetricRow[];
        roleScoutB: ComparisonMetricRow[];
        roleSummarySentence: string;
        longevityCard: {
          matchesA: number | null;
          matchesB: number | null;
          minutesA: number | null;
          minutesB: number | null;
        };
        universalRows: ComparisonMetricRow[];
      }
    | null;
  badges: DeterministicBadge[];
  sources: {
    sourceA: string;
    sourceUrlA: string | null;
    updatedAtA: string;
    completenessA: 'complete' | 'partial';
    sourceB: string;
    sourceUrlB: string | null;
    updatedAtB: string;
    completenessB: 'complete' | 'partial';
  };
}

export const POSITION_LABELS: Record<Position, string> = {
  GK: 'Goleiro',
  DF: 'Defensor',
  MF: 'Meio-campista',
  FW: 'Atacante',
};

export const HEADLINE_METRIC_KEYS: Record<Position, string[]> = {
  GK: ['matches', 'clean_sheets', 'penalties_saved'],
  DF: ['matches', 'clean_sheets', 'goals'],
  MF: ['matches', 'goals', 'assists'],
  FW: ['matches', 'goals', 'assists'],
};