import { useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

export function usePersonDetail(id: number | undefined) {
  return useQuery({
    queryKey: id ? queryKeys.person.detail(id) : ['person', 'detail', 'idle'],
    queryFn: () => tmdb.person.detail(id as number),
    enabled: typeof id === 'number' && id > 0,
  });
}

export function usePopularPeople(page = 1) {
  return useQuery({
    queryKey: queryKeys.person.popular(page),
    queryFn: () => tmdb.person.popular(page),
  });
}
