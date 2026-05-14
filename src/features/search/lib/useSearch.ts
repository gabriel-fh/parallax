import { useState } from 'react';
import { useSearchMulti } from '@/src/data/queries';
import { useDebouncedValue } from './useDebounced';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;

export function useSearch() {
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, DEBOUNCE_MS);
  const results = useSearchMulti(debounced);
  const isSearching = debounced.trim().length >= MIN_QUERY_LENGTH;

  return {
    query,
    setQuery,
    isSearching,
    loading: results.isLoading,
    error: results.isError,
    items: results.data?.results ?? [],
  };
}
