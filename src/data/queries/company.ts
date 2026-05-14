import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { tmdb } from '../api/endpoints';
import { queryKeys } from '../queryClient';

const ONE_DAY = 1000 * 60 * 60 * 24;

export function useCompanyDetail(id: number | undefined) {
  return useQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.detail(id)
        : ['company', 'detail', 'idle'],
    queryFn: () => tmdb.companies.detail(id as number),
    enabled: typeof id === 'number' && id > 0,
    staleTime: ONE_DAY,
  });
}

export function useCompanyAlternativeNames(id: number | undefined) {
  return useQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.alternativeNames(id)
        : ['company', 'alt-names', 'idle'],
    queryFn: () => tmdb.companies.alternativeNames(id as number),
    enabled: typeof id === 'number' && id > 0,
    staleTime: ONE_DAY,
  });
}

export function useCompanyImages(id: number | undefined) {
  return useQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.images(id)
        : ['company', 'images', 'idle'],
    queryFn: () => tmdb.companies.images(id as number),
    enabled: typeof id === 'number' && id > 0,
    staleTime: ONE_DAY,
  });
}

export function useCompanyMovies(
  id: number | undefined,
  page = 1,
  sortBy = 'popularity.desc',
) {
  return useQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.movies(id, page, sortBy)
        : ['company', 'movies', 'idle', sortBy, page],
    queryFn: () => tmdb.companies.movies(id as number, page, sortBy),
    enabled: typeof id === 'number' && id > 0,
  });
}

export function useCompanyTv(
  id: number | undefined,
  page = 1,
  sortBy = 'popularity.desc',
) {
  return useQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.tv(id, page, sortBy)
        : ['company', 'tv', 'idle', sortBy, page],
    queryFn: () => tmdb.companies.tv(id as number, page, sortBy),
    enabled: typeof id === 'number' && id > 0,
  });
}

export function useInfiniteCompanyMovies(
  id: number | undefined,
  sortBy = 'popularity.desc',
) {
  return useInfiniteQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.moviesInfinite(id, sortBy)
        : ['company', 'movies', 'infinite', 'idle', sortBy],
    queryFn: ({ pageParam }) => tmdb.companies.movies(id as number, pageParam, sortBy),
    enabled: typeof id === 'number' && id > 0,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useInfiniteCompanyTv(
  id: number | undefined,
  sortBy = 'popularity.desc',
) {
  return useInfiniteQuery({
    queryKey:
      typeof id === 'number'
        ? queryKeys.company.tvInfinite(id, sortBy)
        : ['company', 'tv', 'infinite', 'idle', sortBy],
    queryFn: ({ pageParam }) => tmdb.companies.tv(id as number, pageParam, sortBy),
    enabled: typeof id === 'number' && id > 0,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}
