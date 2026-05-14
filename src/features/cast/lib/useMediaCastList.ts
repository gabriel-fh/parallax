import { useMemo } from 'react';
import { useMovieDetail, useTvDetail } from '@/src/data/queries';
import { normalizeCast, normalizeCrew, type NormalizedCreditMember } from '@/src/shared/lib';
import type { Credits } from '@/src/data/api/types';

export interface MediaCastListVM {
  loading: boolean;
  error: boolean;
  title: string;
  cast: NormalizedCreditMember[];
  crew: NormalizedCreditMember[];
}

export function useMediaCastList(kind: 'movie' | 'tv', id: number): MediaCastListVM {
  const movie = useMovieDetail(kind === 'movie' ? id : undefined);
  const tv = useTvDetail(kind === 'tv' ? id : undefined);

  const credits: Credits | undefined = useMemo(() => {
    if (kind === 'movie') return movie.data?.credits;
    return tv.data?.aggregate_credits ?? tv.data?.credits;
  }, [kind, movie.data, tv.data]);

  const cast = useMemo(() => normalizeCast(credits?.cast ?? []), [credits]);
  const crew = useMemo(() => normalizeCrew(credits?.crew ?? []), [credits]);

  const title = kind === 'movie' ? (movie.data?.title ?? '') : (tv.data?.name ?? '');
  const loading = kind === 'movie' ? movie.isLoading : tv.isLoading;
  const error = kind === 'movie' ? movie.isError : tv.isError;

  return { loading, error, title, cast, crew };
}
