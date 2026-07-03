import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useInfiniteSearchMulti, useTmdbCacheSync } from '@/src/data/queries';
import { trendingItemsToUpsertInputs } from '@/src/data/services';
import { useRecentSearches } from '@/src/stores/recentSearches';
import type { TrendingItem } from '@/src/data/api/types';
import { useDebouncedValue } from '@/src/shared/lib';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;

export function useSearch() {
  const [query, setQuery] = useState('');
  const queryClient = useQueryClient();
  /* When the user clears the field (X button) we flush the debounce
     synchronously. A 0ms timer wasn't enough: if the user pressed X and
     started typing again within the same React render batch, the cleanup
     would cancel the 0ms timer before it fired and the previous term would
     linger as the debounced value for ~350ms — long enough to flash the
     previous results on screen. */
  const debounced = useDebouncedValue(query, DEBOUNCE_MS, query.trim() === '');

  useEffect(() => {
    if (debounced.trim() === '') {
      queryClient.removeQueries({ queryKey: ['search', 'infinite'] });
    }
  }, [debounced, queryClient]);

  const previousDebouncedRef = useRef('');
  const allowCarryover = previousDebouncedRef.current.trim() !== '';
  useEffect(() => {
    previousDebouncedRef.current = debounced;
  }, [debounced]);

  const result = useInfiniteSearchMulti(debounced, allowCarryover);
  const isSearching = debounced.trim().length >= MIN_QUERY_LENGTH;

  // Guarda o termo nas buscas recentes quando ele retorna resultados
  const addRecent = useRecentSearches((s) => s.add);
  const hasResults = (result.data?.pages[0]?.results.length ?? 0) > 0;
  useEffect(() => {
    if (isSearching && hasResults) addRecent(debounced);
  }, [isSearching, hasResults, debounced, addRecent]);

  const items = useMemo<TrendingItem[]>(() => {
    const all = result.data?.pages.flatMap((p) => p.results) ?? [];
    const seen = new Set<string>();
    return all.filter((item) => {
      const key = `${item.media_type}-${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [result.data]);

  // Regra do UPSERT: resultados exibidos alimentam o cache `media` do
  // Supabase em background, mantendo os posters das listas atualizados.
  const cacheItems = useMemo(() => trendingItemsToUpsertInputs(items), [items]);
  useTmdbCacheSync(cacheItems);

  return {
    query,
    setQuery,
    debouncedQuery: debounced,
    isSearching,
    loading: result.isLoading,
    error: result.isError,
    items,
    hasMore: !!result.hasNextPage,
    isFetchingMore: result.isFetchingNextPage,
    fetchMore: result.fetchNextPage,
  };
}
