import { useMemo } from 'react';
import { useCompanyDetail, useInfiniteCompanyTv } from '@/src/data/queries';
import type { TvSummary } from '@/src/data/api/types';

export interface CompanyTvListViewModel {
  loading: boolean;
  error: boolean;
  name: string;
  items: TvSummary[];
  total: number;
  hasMore: boolean;
  isFetchingMore: boolean;
  fetchMore: () => void;
}

export function useCompanyTvListViewModel(id: number): CompanyTvListViewModel {
  const detail = useCompanyDetail(id);
  const query = useInfiniteCompanyTv(id);

  const items = useMemo<TvSummary[]>(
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
