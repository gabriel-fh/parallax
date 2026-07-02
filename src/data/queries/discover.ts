import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';
import type { MediaKind, MediaSummary, PagedResponse } from '../api/types';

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

/** Discover paginado — usado pela tela de busca avançada (filtros). */
export function useInfiniteDiscover(kind: MediaKind, params: DiscoverParams) {
  return useInfiniteQuery({
    queryKey: queryKeys.discover.infinite(kind, params),
    queryFn: ({ pageParam }): Promise<PagedResponse<MediaSummary>> =>
      kind === 'movie'
        ? tmdb.discover.movie({ ...params, page: pageParam })
        : tmdb.discover.tv({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < Math.min(last.total_pages, 500) ? last.page + 1 : undefined,
  });
}
