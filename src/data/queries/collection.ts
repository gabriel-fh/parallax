import { useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

export function useCollection(id: number | undefined) {
  return useQuery({
    queryKey:
      typeof id === 'number' && id > 0
        ? queryKeys.collection.detail(id)
        : ['collection', 'detail', 'idle'],
    queryFn: () => tmdb.collections.detail(id as number),
    enabled: typeof id === 'number' && id > 0,
  });
}
