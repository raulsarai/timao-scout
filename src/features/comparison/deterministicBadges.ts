import { Position, StatRecord } from '@/features/catalog/schemas';
import { ComparisonMetricRow, DeterministicBadge } from './types';

interface EvaluateBadgesParams {
  positionA: Position;
  positionB: Position;
  statsA: StatRecord | null;
  statsB: StatRecord | null;
  titlesCountA: number;
  titlesCountB: number;
  allRows: Map<string, ComparisonMetricRow>;
}

function hasClearWinner(row: ComparisonMetricRow | undefined): 'A' | 'B' | null {
  if (!row || !row.isComparable || row.rawA === null || row.rawB === null) {
    return null;
  }
  if (row.winner === 'A' || row.winner === 'B') {
    return row.winner;
  }
  return null;
}

export function evaluateDeterministicBadges(
  params: EvaluateBadgesParams
): DeterministicBadge[] {
  const badges: DeterministicBadge[] = [];
  const matchesA = params.statsA?.matches ?? 0;
  const matchesB = params.statsB?.matches ?? 0;
  const minutesA = params.statsA?.minutes ?? 0;
  const minutesB = params.statsB?.minutes ?? 0;
  const bothMinMatches = matchesA >= 20 && matchesB >= 20;
  const bothMinMinutes = minutesA >= 1800 && minutesB >= 1800;

  if (params.positionA === 'GK' && params.positionB === 'GK' && bothMinMatches) {
    const csWinner = hasClearWinner(params.allRows.get('clean_sheets'));
    if (csWinner) {
      badges.push({
        id: 'parede_alvinegra',
        label: 'Parede Alvinegra',
        category: 'individual',
        playerSlot: csWinner,
        metricKey: 'clean_sheets',
        ruleDescription: 'Líder em jogos sem sofrer gols (clean sheets), com mínimo de 20 jogos para ambos.',
      });
    }

    const penWinner = hasClearWinner(params.allRows.get('penalties_saved'));
    if (penWinner) {
      badges.push({
        id: 'pegador_penaltis',
        label: 'Pegador de Pênaltis',
        category: 'individual',
        playerSlot: penWinner,
        metricKey: 'penalties_saved',
        ruleDescription: 'Líder em pênaltis defendidos, com mínimo de 20 jogos para ambos.',
      });
    }
  }

  if (params.positionA === 'FW' && params.positionB === 'FW' && bothMinMinutes) {
    const g90Winner = hasClearWinner(params.allRows.get('goals_per_90'));
    if (g90Winner) {
      badges.push({
        id: 'artilheiro_90',
        label: 'Artilheiro por 90',
        category: 'individual',
        playerSlot: g90Winner,
        metricKey: 'goals_per_90',
        ruleDescription: 'Líder em gols por 90 minutos, com mínimo de 1.800 minutos para ambos.',
      });
    }
  }

  const bothMFOrFW =
    (params.positionA === 'MF' || params.positionA === 'FW') &&
    (params.positionB === 'MF' || params.positionB === 'FW');

  if (bothMFOrFW && bothMinMinutes) {
    const a90Winner = hasClearWinner(params.allRows.get('assists_per_90'));
    if (a90Winner) {
      badges.push({
        id: 'criador_90',
        label: 'Criador por 90',
        category: 'individual',
        playerSlot: a90Winner,
        metricKey: 'assists_per_90',
        ruleDescription: 'Líder em assistências por 90 minutos, com mínimo de 1.800 minutos para ambos.',
      });
    }
  }

  if (bothMinMatches) {
    const ycWinner = hasClearWinner(params.allRows.get('yellow_cards_per_match'));
    if (ycWinner) {
      badges.push({
        id: 'mais_disciplinado',
        label: 'Mais Disciplinado',
        category: 'individual',
        playerSlot: ycWinner,
        metricKey: 'yellow_cards_per_match',
        ruleDescription: 'Menor média de cartões amarelos por jogo, com mínimo de 20 jogos para ambos.',
      });
    }
  }

  if (params.titlesCountA !== params.titlesCountB) {
    badges.push({
      id: 'colecionador_tacas',
      label: 'Colecionador de Taças',
      category: 'clube',
      playerSlot: params.titlesCountA > params.titlesCountB ? 'A' : 'B',
      metricKey: 'titles',
      ruleDescription: 'Líder em contagem de títulos oficiais derivados de player_honors.',
    });
  }

  const finalsWinner = hasClearWinner(params.allRows.get('finals_played'));
  if (finalsWinner) {
    badges.push({
      id: 'homem_momentos',
      label: 'Homem dos Momentos',
      category: 'clube',
      playerSlot: finalsWinner,
      metricKey: 'finals_played',
      ruleDescription: 'Líder em finais oficiais disputadas pelo clube.',
    });
  }

  return badges;
}