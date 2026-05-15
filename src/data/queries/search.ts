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

export function useInfiniteSearchMulti(query: string, allowCarryover = true) {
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
      /* `allowCarryover` is false when the caller knows the previous debounced
         value was empty (the user cleared the input). In that case React
         Query's `previousQuery` still points to the last *successful* search
         — skipping over the disabled empty observation — so without this
         guard a new term that happens to share a prefix with the prior one
         would briefly render the prior results. */
      if (!allowCarryover) return undefined;
      if (!previousData || !previousQuery) return undefined;
      const prevTerm = ((previousQuery.queryKey[2] as string | undefined) ?? '').trim();
      if (!prevTerm || !trimmed) return undefined;
      return trimmed.startsWith(prevTerm) || prevTerm.startsWith(trimmed)
        ? previousData
        : undefined;
    },
  });
}
