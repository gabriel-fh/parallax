import { useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

export type TrendingWindow = 'day' | 'week';

export function useTrendingAll(window: TrendingWindow = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.all(window),
    queryFn: () => tmdb.trending.all(window),
  });
}

export function useTrendingMovies(window: TrendingWindow = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.movies(window),
    queryFn: () => tmdb.trending.movies(window),
  });
}

export function useTrendingTv(window: TrendingWindow = 'week') {
  return useQuery({
    queryKey: queryKeys.trending.tv(window),
    queryFn: () => tmdb.trending.tv(window),
  });
}
