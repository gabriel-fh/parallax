import { useQuery } from '@tanstack/react-query';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

export function useMovieGenres() {
  return useQuery({
    queryKey: queryKeys.genres.movie(),
    queryFn: () => tmdb.genres.movie(),
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function useTvGenres() {
  return useQuery({
    queryKey: queryKeys.genres.tv(),
    queryFn: () => tmdb.genres.tv(),
    staleTime: 1000 * 60 * 60 * 24,
  });
}
