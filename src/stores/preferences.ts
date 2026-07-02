import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';
import type { MediaKind } from '@/src/data/api/types';

export type MediaKindFilter = MediaKind | 'all';

interface PreferencesState {
  mediaKind: MediaKindFilter;
  setMediaKind: (kind: MediaKindFilter) => void;

  /** Região usada em watch providers / "onde assistir". */
  watchRegion: string;
  setWatchRegion: (region: string) => void;

  /** IDs (TMDB) dos serviços de streaming que o usuário assina. */
  myProviderIds: number[];
  toggleProvider: (id: number) => void;
  hasProvider: (id: number) => boolean;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set, get) => ({
      mediaKind: 'all',
      setMediaKind: (mediaKind) => set({ mediaKind }),

      watchRegion: 'BR',
      setWatchRegion: (watchRegion) => set({ watchRegion }),

      myProviderIds: [],
      toggleProvider: (id) => {
        const current = get().myProviderIds;
        set({
          myProviderIds: current.includes(id)
            ? current.filter((p) => p !== id)
            : [...current, id],
        });
      },
      hasProvider: (id) => get().myProviderIds.includes(id),
    }),
    {
      name: 'parallax:preferences',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
