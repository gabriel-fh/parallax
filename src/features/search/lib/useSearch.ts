import { useMemo, useState } from 'react';
import { useInfiniteSearchMulti } from '@/src/data/queries';
import type { TrendingItem } from '@/src/data/api/types';
import { useDebouncedValue } from './useDebounced';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;

export function useSearch() {
  const [query, setQuery] = useState('');
  /* When the user clears the field (X button) we flush the debounce
     immediately. Otherwise the previous term lingered as the debounced value
     for 350ms and could trigger a "keepPreviousData" flash if the user
     started typing a brand-new term within that window. */
  const debounced = useDebouncedValue(query, query.trim() === '' ? 0 : DEBOUNCE_MS);
  const result = useInfiniteSearchMulti(debounced);
  const isSearching = debounced.trim().length >= MIN_QUERY_LENGTH;

  const items = useMemo<TrendingItem[]>(
    () => result.data?.pages.flatMap((p) => p.results) ?? [],
    [result.data],
  );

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
