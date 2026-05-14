import { useMemo } from 'react';
import { useTvDetail, useTvSeason } from '@/src/data/queries';
import { normalizeCast, normalizeCrew, type NormalizedCreditMember } from '@/src/shared/lib';

export interface SeasonCastListVM {
  loading: boolean;
  error: boolean;
  showName: string;
  cast: NormalizedCreditMember[];
  crew: NormalizedCreditMember[];
}

export function useSeasonCastList(tvId: number, seasonNum: number): SeasonCastListVM {
  const tv = useTvDetail(tvId);
  const season = useTvSeason(tvId, seasonNum);

  const cast = useMemo(
    () => normalizeCast(season.data?.credits?.cast ?? []),
    [season.data],
  );
  const crew = useMemo(
    () => normalizeCrew(season.data?.credits?.crew ?? []),
    [season.data],
  );

  return {
    loading: season.isLoading,
    error: season.isError || !season.data,
    showName: tv.data?.name ?? '',
    cast,
    crew,
  };
}
