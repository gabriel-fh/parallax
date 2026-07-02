import { useMemo } from 'react';
import { useInfiniteDiscover, useMovieGenres, useTvGenres } from '@/src/data/queries';
import { usePreferences } from '@/src/stores/preferences';
import { countActiveFilters, useDiscoverFilters } from '@/src/stores/discoverFilters';
import type { Genre, MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';
import { buildDiscoverParams } from './buildDiscoverParams';

export interface DiscoverViewModel {
  kind: MediaKind;
  setKind: (kind: MediaKind) => void;
  genres: Genre[];
  activeFilterCount: number;
  items: (MovieSummary | TvSummary)[];
  loading: boolean;
  error: boolean;
  hasMore: boolean;
  isFetchingMore: boolean;
  fetchMore: () => void;
}

export function useDiscoverViewModel(): DiscoverViewModel {
  const filters = useDiscoverFilters();
  const region = usePreferences((s) => s.watchRegion);

  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();
  const genres =
    (filters.kind === 'movie' ? movieGenres.data?.genres : tvGenres.data?.genres) ?? [];

  const params = useMemo(
    () =>
      buildDiscoverParams(
        {
          kind: filters.kind,
          sortBy: filters.sortBy,
          genreIds: filters.genreIds,
          yearPreset: filters.yearPreset,
          minRating: filters.minRating,
          runtime: filters.runtime,
          language: filters.language,
          providerIds: filters.providerIds,
        },
        region,
      ),
    [
      filters.kind,
      filters.sortBy,
      filters.genreIds,
      filters.yearPreset,
      filters.minRating,
      filters.runtime,
      filters.language,
      filters.providerIds,
      region,
    ],
  );

  const result = useInfiniteDiscover(filters.kind, params);

  const items = useMemo(() => {
    const all = result.data?.pages.flatMap((p) => p.results) ?? [];
    const seen = new Set<number>();
    return all.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [result.data]);

  return {
    kind: filters.kind,
    setKind: filters.setKind,
    genres,
    activeFilterCount: countActiveFilters(filters),
    items,
    loading: result.isLoading,
    error: result.isError,
    hasMore: !!result.hasNextPage,
    isFetchingMore: result.isFetchingNextPage,
    fetchMore: result.fetchNextPage,
  };
}
