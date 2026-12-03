import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ComparisonScale, ScopeSelection } from '../features/catalog/schemas';
import { STORAGE_KEYS } from '../lib/storageKeys';

export interface SavedDuel {
  id: string;
  playerASlug: string;
  playerBSlug: string;
  scale: ComparisonScale;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  savedAt: string;
}

interface SavedDuelsState {
  savedDuels: SavedDuel[];
  saveDuel: (duel: Omit<SavedDuel, 'id' | 'savedAt'>) => void;
  removeDuel: (id: string) => void;
  isDuelSaved: (playerASlug: string, playerBSlug: string, scopeA: ScopeSelection, scopeB: ScopeSelection) => boolean;
}

export const useSavedDuelsStore = create<SavedDuelsState>()(
  persist(
    (set, get) => ({
      savedDuels: [],
      saveDuel: (duel) =>
        set((state) => {
          const id = `${duel.playerASlug}:${duel.playerBSlug}:${duel.scopeA}:${duel.scopeB}:${duel.scale}`;
          if (state.savedDuels.some((item) => item.id === id)) {
            return state;
          }
          return {
            savedDuels: [
              {
                ...duel,
                id,
                savedAt: new Date().toISOString(),
              },
              ...state.savedDuels,
            ],
          };
        }),
      removeDuel: (id) =>
        set((state) => ({
          savedDuels: state.savedDuels.filter((item) => item.id !== id),
        })),
      isDuelSaved: (playerASlug, playerBSlug, scopeA, scopeB) =>
        get().savedDuels.some(
          (item) =>
            item.playerASlug === playerASlug &&
            item.playerBSlug === playerBSlug &&
            item.scopeA === scopeA &&
            item.scopeB === scopeB
        ),
    }),
    {
      name: STORAGE_KEYS.SAVED_DUELS,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);