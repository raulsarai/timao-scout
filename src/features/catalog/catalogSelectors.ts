import { PlayerWithCatalogData } from '@/features/comparison/types';
import { CatalogBundle } from './schemas';

export function getPlayerWithCatalogData(
  bundle: CatalogBundle,
  playerId: string
): PlayerWithCatalogData | null {
  const player = bundle.players.find((p) => p.id === playerId);
  if (!player) {
    return null;
  }

  return {
    player,
    stints: bundle.stints.filter((s) => s.player_id === playerId),
    careerStats:
      bundle.careerStats.find(
        (c) => c.player_id === playerId && c.competition === 'ALL_OFFICIAL'
      ) ?? null,
    seasonStats: bundle.seasonStats.filter(
      (s) => s.player_id === playerId && s.competition === 'ALL_OFFICIAL'
    ),
    honors: bundle.honors.filter((h) => h.player_id === playerId),
  };
}

export function getPlayerHonorsCount(
  bundle: CatalogBundle,
  playerId: string
): number {
  return bundle.honors.filter((h) => h.player_id === playerId).length;
}