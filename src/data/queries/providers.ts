import { useQueries, useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';
import type { ItemWatchProviders, MediaKind } from '../api/types';

/** Serviços de streaming disponíveis numa região (para filtros / "meus serviços"). */
export function useProviderList(kind: MediaKind, region: string) {
  return useQuery({
    queryKey: queryKeys.providers.list(kind, region),
    queryFn: () => (kind === 'movie' ? tmdb.providers.movie(region) : tmdb.providers.tv(region)),
    staleTime: 1000 * 60 * 60 * 24, // catálogo de serviços muda raramente
  });
}

export interface ItemProvidersResult {
  id: number;
  kind: MediaKind;
  data: ItemWatchProviders | undefined;
  isLoading: boolean;
}

/** Providers de vários títulos de uma vez (usado em "para assistir agora"). */
export function useItemsWatchProviders(
  items: { id: number; kind: MediaKind }[],
): { results: ItemProvidersResult[]; isLoading: boolean } {
  const queries = useQueries({
    queries: items.map((item) => ({
      queryKey: queryKeys.providers.item(item.kind, item.id),
      queryFn: () =>
        item.kind === 'movie'
          ? tmdb.movies.watchProviders(item.id)
          : tmdb.tv.watchProviders(item.id),
      staleTime: 1000 * 60 * 60 * 6,
    })),
  });

  return {
    results: queries.map((q, i) => ({
      id: items[i].id,
      kind: items[i].kind,
      data: q.data,
      isLoading: q.isLoading,
    })),
    isLoading: queries.some((q) => q.isLoading),
  };
}
