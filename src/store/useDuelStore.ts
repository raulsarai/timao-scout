import { create } from 'zustand';
import { ComparisonScale, ScopeSelection } from '../features/catalog/schemas';

export type CrossPositionTab = 'club_impact' | 'role_scout' | 'direct_versus';

interface DuelState {
  playerAId: string | null;
  playerBId: string | null;
  scale: ComparisonScale;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  crossPositionTab: CrossPositionTab;
  setSlotA: (playerId: string) => void;
  setSlotB: (playerId: string) => void;
  setScale: (scale: ComparisonScale) => void;
  setScopeA: (scope: ScopeSelection) => void;
  setScopeB: (scope: ScopeSelection) => void;
  setCrossPositionTab: (tab: CrossPositionTab) => void;
  loadDuel: (payload: {
    playerAId: string;
    playerBId: string;
    scale?: ComparisonScale;
    scopeA?: ScopeSelection;
    scopeB?: ScopeSelection;
  }) => void;
}

export const useDuelStore = create<DuelState>((set) => ({
  playerAId: null,
  playerBId: null,
  scale: 'absolute',
  scopeA: 'career',
  scopeB: 'career',
  crossPositionTab: 'club_impact',
  setSlotA: (playerId) =>
    set((state) => {
      if (playerId === state.playerBId) {
        return state;
      }
      return { playerAId: playerId, scopeA: 'career' };
    }),
  setSlotB: (playerId) =>
    set((state) => {
      if (playerId === state.playerAId) {
        return state;
      }
      return { playerBId: playerId, scopeB: 'career' };
    }),
  setScale: (scale) => set({ scale }),
  setScopeA: (scopeA) => set({ scopeA }),
  setScopeB: (scopeB) => set({ scopeB }),
  setCrossPositionTab: (crossPositionTab) => set({ crossPositionTab }),
  loadDuel: ({ playerAId, playerBId, scale = 'absolute', scopeA = 'career', scopeB = 'career' }) =>
    set((state) => {
      if (playerAId === playerBId) {
        return state;
      }
      return {
        playerAId,
        playerBId,
        scale,
        scopeA,
        scopeB,
        crossPositionTab: 'club_impact',
      };
    }),
}));