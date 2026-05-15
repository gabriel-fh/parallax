import { useMemo } from 'react';
import { useCompanyDetail, useInfiniteCompanyMovies } from '@/src/data/queries';
import type { MovieSummary } from '@/src/data/api/types';

export interface CompanyMoviesListViewModel {
  loading: boolean;
  error: boolean;
  name: string;
  items: MovieSummary[];
  total: number;
  hasMore: boolean;
  isFetchingMore: boolean;
  fetchMore: () => void;
}

export function useCompanyMoviesListViewModel(id: number): CompanyMoviesListViewModel {
  const detail = useCompanyDetail(id);
  const query = useInfiniteCompanyMovies(id);

  const items = useMemo<MovieSummary[]>(
    () => query.data?.pages.flatMap((p) => p.results) ?? [],
    [query.data],
  );

  const total = query.data?.pages[0]?.total_results ?? items.length;

  return {
    loading: query.isLoading,
    error: query.isError,
    name: detail.data?.name ?? '',
    items,
    total,
    hasMore: !!query.hasNextPage,
    isFetchingMore: query.isFetchingNextPage,
    fetchMore: query.fetchNextPage,
  };
}
