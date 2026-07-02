import { create } from 'zustand';
import type { MediaKind } from '@/src/data/api/types';

export type YearPreset = '2020s' | '2010s' | '2000s' | '1990s' | '1980s' | 'classic';
export type RuntimePreset = 'short' | 'medium' | 'long' | 'epic';
export type MinRatingPreset = 6 | 7 | 8;
export type SortOption =
  | 'popularity.desc'
  | 'vote_average.desc'
  | 'primary_release_date.desc'
  | 'revenue.desc';

export interface DiscoverFilters {
  kind: MediaKind;
  sortBy: SortOption;
  genreIds: number[];
  yearPreset?: YearPreset;
  minRating?: MinRatingPreset;
  runtime?: RuntimePreset;
  language?: string;
  providerIds: number[];
}

interface DiscoverFiltersState extends DiscoverFilters {
  setKind: (kind: MediaKind) => void;
  setSortBy: (sortBy: SortOption) => void;
  toggleGenre: (id: number) => void;
  setYearPreset: (preset: YearPreset | undefined) => void;
  setMinRating: (rating: MinRatingPreset | undefined) => void;
  setRuntime: (runtime: RuntimePreset | undefined) => void;
  setLanguage: (language: string | undefined) => void;
  toggleFilterProvider: (id: number) => void;
  reset: () => void;
  /** Prepara a tela de descoberta a partir de um chip de gênero. */
  presetGenre: (kind: MediaKind, genreId: number) => void;
}

const INITIAL: DiscoverFilters = {
  kind: 'movie',
  sortBy: 'popularity.desc',
  genreIds: [],
  yearPreset: undefined,
  minRating: undefined,
  runtime: undefined,
  language: undefined,
  providerIds: [],
};

export const useDiscoverFilters = create<DiscoverFiltersState>((set, get) => ({
  ...INITIAL,

  setKind: (kind) =>
    set({
      kind,
      // ordenações/filtros exclusivos de filmes não valem para séries
      sortBy: kind === 'tv' && get().sortBy === 'revenue.desc' ? 'popularity.desc' : get().sortBy,
      runtime: kind === 'tv' ? undefined : get().runtime,
      genreIds: [],
    }),
  setSortBy: (sortBy) => set({ sortBy }),
  toggleGenre: (id) =>
    set({
      genreIds: get().genreIds.includes(id)
        ? get().genreIds.filter((g) => g !== id)
        : [...get().genreIds, id],
    }),
  setYearPreset: (yearPreset) => set({ yearPreset }),
  setMinRating: (minRating) => set({ minRating }),
  setRuntime: (runtime) => set({ runtime }),
  setLanguage: (language) => set({ language }),
  toggleFilterProvider: (id) =>
    set({
      providerIds: get().providerIds.includes(id)
        ? get().providerIds.filter((p) => p !== id)
        : [...get().providerIds, id],
    }),
  reset: () => set({ ...INITIAL, kind: get().kind }),
  presetGenre: (kind, genreId) => set({ ...INITIAL, kind, genreIds: [genreId] }),
}));

/** Quantos filtros (além da ordenação padrão) estão ativos. */
export function countActiveFilters(f: DiscoverFilters): number {
  let count = f.genreIds.length + f.providerIds.length;
  if (f.yearPreset) count += 1;
  if (f.minRating) count += 1;
  if (f.runtime) count += 1;
  if (f.language) count += 1;
  if (f.sortBy !== 'popularity.desc') count += 1;
  return count;
}
