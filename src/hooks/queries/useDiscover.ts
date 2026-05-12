import { useQuery } from '@tanstack/react-query';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

type DiscoverParams = Record<string, string | number | boolean | undefined>;

export function useDiscoverMovies(params: DiscoverParams) {
  return useQuery({
    queryKey: queryKeys.discover.movie(params),
    queryFn: () => tmdb.discover.movie(params),
  });
}

export function useDiscoverTv(params: DiscoverParams) {
  return useQuery({
    queryKey: queryKeys.discover.tv(params),
    queryFn: () => tmdb.discover.tv(params),
  });
}
