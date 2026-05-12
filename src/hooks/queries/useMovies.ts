import { useQuery } from '@tanstack/react-query';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

type MovieCategory = 'popular' | 'top_rated' | 'now_playing' | 'upcoming';

export function useMovieList(category: MovieCategory, page = 1) {
  return useQuery({
    queryKey: queryKeys.movies.list(category, page),
    queryFn: () => tmdb.movies.list(category, page),
  });
}

export function useMovieDetail(id: number | undefined) {
  return useQuery({
    queryKey: id ? queryKeys.movies.detail(id) : ['movies', 'detail', 'idle'],
    queryFn: () => tmdb.movies.detail(id as number),
    enabled: typeof id === 'number' && id > 0,
  });
}
