import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';

interface RecentSearchesState {
  terms: string[];
  add: (term: string) => void;
  remove: (term: string) => void;
  clear: () => void;
}

const MAX_TERMS = 10;

export const useRecentSearches = create<RecentSearchesState>()(
  persist(
    (set, get) => ({
      terms: [],

      add: (raw) => {
        const term = raw.trim();
        if (term.length < 3) return;
        const lower = term.toLowerCase();
        // remove duplicatas e termos parciais do mesmo texto ("aveng" → "avengers")
        const rest = get().terms.filter((t) => {
          const tl = t.toLowerCase();
          return tl !== lower && !lower.startsWith(tl) && !tl.startsWith(lower);
        });
        set({ terms: [term, ...rest].slice(0, MAX_TERMS) });
      },

      remove: (term) => set({ terms: get().terms.filter((t) => t !== term) }),
      clear: () => set({ terms: [] }),
    }),
    {
      name: 'parallax:recent-searches',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
