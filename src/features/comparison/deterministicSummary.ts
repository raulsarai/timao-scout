import { MetricDefinition, Position } from '@/features/catalog/schemas';
import { ComparisonMetricRow, POSITION_LABELS } from './types';

export function buildSamePositionSentence(
  nameA: string,
  nameB: string,
  rows: ComparisonMetricRow[],
  metricDefinitions: MetricDefinition[]
): string {
  const defMap = new Map(metricDefinitions.map((m) => [m.key, m]));
  const comparableIndividualRows = rows.filter((row) => {
    const def = defMap.get(row.metricKey);
    return Boolean(def?.is_individual && row.isComparable);
  });

  if (comparableIndividualRows.length < 3) {
    return '';
  }

  let winsA = 0;
  let winsB = 0;

  for (const row of comparableIndividualRows) {
    if (row.winner === 'A') winsA += 1;
    if (row.winner === 'B') winsB += 1;
  }

  if (winsA === winsB) {
    return 'Os dois atletas dividem a liderança nas métricas comparáveis.';
  }

  const leaderName = winsA > winsB ? nameA : nameB;
  const leaderCount = Math.max(winsA, winsB);
  return `${leaderName} lidera em ${leaderCount} de ${comparableIndividualRows.length} métricas individuais comparáveis.`;
}

export function buildCrossPositionSentence(
  nameA: string,
  positionA: Position,
  nameB: string,
  positionB: Position
): string {
  return `${nameA} se destaca como ${POSITION_LABELS[positionA]}. ${nameB} se destaca como ${POSITION_LABELS[positionB]}.`;
}