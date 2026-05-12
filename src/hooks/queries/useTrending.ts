import { useQuery } from '@tanstack/react-query';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

type Window = 'day' | 'week';

export function useTrendingAll(window: Window = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.all(window),
    queryFn: () => tmdb.trending.all(window),
  });
}

export function useTrendingMovies(window: Window = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.movies(window),
    queryFn: () => tmdb.trending.movies(window),
  });
}

export function useTrendingTv(window: Window = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.tv(window),
    queryFn: () => tmdb.trending.tv(window),
  });
}
