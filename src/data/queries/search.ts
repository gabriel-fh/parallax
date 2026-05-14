import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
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

export function useInfiniteSearchMulti(query: string) {
  const trimmed = query.trim();
  const enabled = trimmed.length >= 2;
  return useInfiniteQuery({
    queryKey: queryKeys.search.infinite(trimmed),
    queryFn: ({ pageParam }) => tmdb.search.multi(trimmed, pageParam),
    enabled,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    /* Keep the previous result visible only when the new term is a refinement
       of the previous one (or vice-versa). When the user clears the input and
       starts a fresh search, the old results would flash for ~1 frame under
       `keepPreviousData`; checking the shared prefix avoids that while
       preserving the smooth transition during iterative typing. */
    placeholderData: (previousData, previousQuery) => {
      if (!previousData || !previousQuery) return undefined;
      const prevTerm = ((previousQuery.queryKey[2] as string | undefined) ?? '').trim();
      /* Bail when either side is empty. Without the `!trimmed` guard,
         `prevTerm.startsWith('')` would always succeed and the cleared
         state would carry the previous results forward into the next
         search. */
      if (!prevTerm || !trimmed) return undefined;
      return trimmed.startsWith(prevTerm) || prevTerm.startsWith(trimmed)
        ? previousData
        : undefined;
    },
  });
}
