import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

export function useSearchMulti(query: string, page = 1) {
  const enabled = query.trim().length >= 2;
  return useQuery({
    queryKey: queryKeys.search.multi(query, page),
    queryFn: () => tmdb.search.multi(query, page),
    enabled,
    placeholderData: keepPreviousData,
  });
}
