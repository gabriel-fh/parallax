import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';
import type { MediaKind } from '@/src/data/api/types';
import type { MediaSnapshot } from './library';

export interface HistoryEntry {
  id: number;
  kind: MediaKind;
  viewedAt: number;
  snapshot: MediaSnapshot;
}

interface HistoryState {
  entries: HistoryEntry[];
  record: (id: number, kind: MediaKind, snapshot: MediaSnapshot) => void;
  remove: (id: number, kind: MediaKind) => void;
  clear: () => void;
}

const MAX_ENTRIES = 60;

export const useHistory = create<HistoryState>()(
  persist(
    (set, get) => ({
      entries: [],

      record: (id, kind, snapshot) => {
        const rest = get().entries.filter((e) => !(e.id === id && e.kind === kind));
        set({
          entries: [{ id, kind, viewedAt: Date.now(), snapshot }, ...rest].slice(
            0,
            MAX_ENTRIES,
          ),
        });
      },

      remove: (id, kind) =>
        set({ entries: get().entries.filter((e) => !(e.id === id && e.kind === kind)) }),

      clear: () => set({ entries: [] }),
    }),
    {
      name: 'parallax:history',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
