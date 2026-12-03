import { Player, PlayerStint, Position } from '@/features/catalog/schemas';

export interface PlayerFilterCriteria {
  search: string;
  position: Position | 'ALL';
  onlyCurrent: boolean;
  periodStart: number | null;
  periodEnd: number | null;
}

export function filterPlayers(
  players: Player[],
  stints: PlayerStint[],
  criteria: PlayerFilterCriteria
): Player[] {
  const normalizedSearch = criteria.search.trim().toLowerCase();

  return players.filter((player) => {
    if (criteria.position !== 'ALL' && player.position !== criteria.position) {
      return false;
    }

    if (criteria.onlyCurrent && !player.is_current) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const nameMatch = player.name.toLowerCase().includes(normalizedSearch);
      const nicknameMatch = (player.nickname ?? '').toLowerCase().includes(normalizedSearch);
      const stintsForPlayer = stints.filter((s) => s.player_id === player.id);
      const yearMatch = stintsForPlayer.some(
        (s) =>
          String(s.start_year).includes(normalizedSearch) ||
          (s.end_year !== null && String(s.end_year).includes(normalizedSearch))
      );

      if (!nameMatch && !nicknameMatch && !yearMatch) {
        return false;
      }
    }

    if (criteria.periodStart !== null || criteria.periodEnd !== null) {
      const playerStints = stints.filter((s) => s.player_id === player.id);
      if (playerStints.length === 0) {
        return false;
      }

      const start = criteria.periodStart ?? 1910;
      const end = criteria.periodEnd ?? new Date().getFullYear();

      const overlapsPeriod = playerStints.some((stint) => {
        const stintEnd = stint.end_year ?? new Date().getFullYear();
        return stint.start_year <= end && stintEnd >= start;
      });

      if (!overlapsPeriod) {
        return false;
      }
    }

    return true;
  });
}