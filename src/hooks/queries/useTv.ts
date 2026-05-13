import { useQuery } from '@tanstack/react-query';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

type TvCategory = 'popular' | 'top_rated' | 'on_the_air' | 'airing_today';

export function useTvList(category: TvCategory, page = 1) {
  return useQuery({
    queryKey: queryKeys.tv.list(category, page),
    queryFn: () => tmdb.tv.list(category, page),
  });
}

export function useTvDetail(id: number | undefined) {
  return useQuery({
    queryKey: id ? queryKeys.tv.detail(id) : ['tv', 'detail', 'idle'],
    queryFn: () => tmdb.tv.detail(id as number),
    enabled: typeof id === 'number' && id > 0,
  });
}

export function useTvSeason(id: number | undefined, seasonNumber: number | undefined) {
  return useQuery({
    queryKey:
      typeof id === 'number' && typeof seasonNumber === 'number'
        ? queryKeys.tv.season(id, seasonNumber)
        : ['tv', 'season', 'idle'],
    queryFn: () => tmdb.tv.season(id as number, seasonNumber as number),
    enabled: typeof id === 'number' && typeof seasonNumber === 'number',
  });
}

export function useTvEpisode(
  id: number | undefined,
  seasonNumber: number | undefined,
  episodeNumber: number | undefined,
) {
  const ready =
    typeof id === 'number' &&
    typeof seasonNumber === 'number' &&
    typeof episodeNumber === 'number';
  return useQuery({
    queryKey: ready
      ? queryKeys.tv.episode(id, seasonNumber, episodeNumber)
      : ['tv', 'episode', 'idle'],
    queryFn: () =>
      tmdb.tv.episode(id as number, seasonNumber as number, episodeNumber as number),
    enabled: ready,
  });
}
