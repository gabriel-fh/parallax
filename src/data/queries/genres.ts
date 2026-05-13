import { useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

const ONE_DAY = 1000 * 60 * 60 * 24;

export function useMovieGenres() {
  return useQuery({
    queryKey: queryKeys.genres.movie(),
    queryFn: () => tmdb.genres.movie(),
    staleTime: ONE_DAY,
  });
}

export function useTvGenres() {
  return useQuery({
    queryKey: queryKeys.genres.tv(),
    queryFn: () => tmdb.genres.tv(),
    staleTime: ONE_DAY,
  });
}
