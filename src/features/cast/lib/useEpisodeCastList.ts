import { useMemo } from 'react';
import { useTvDetail, useTvEpisode } from '@/src/data/queries';
import { normalizeCast, normalizeCrew, type NormalizedCreditMember } from '@/src/shared/lib';

export interface EpisodeCastListVM {
  loading: boolean;
  error: boolean;
  showName: string;
  episodeName: string;
  cast: NormalizedCreditMember[];
  crew: NormalizedCreditMember[];
  guests: NormalizedCreditMember[];
}

export function useEpisodeCastList(
  tvId: number,
  seasonNum: number,
  episodeNum: number,
): EpisodeCastListVM {
  const tv = useTvDetail(tvId);
  const ep = useTvEpisode(tvId, seasonNum, episodeNum);

  const cast = useMemo(() => {
    const credits = tv.data?.aggregate_credits ?? tv.data?.credits;
    return normalizeCast(credits?.cast ?? []);
  }, [tv.data]);

  const crew = useMemo(() => normalizeCrew(ep.data?.crew ?? []), [ep.data]);
  const guests = useMemo(() => normalizeCast(ep.data?.guest_stars ?? []), [ep.data]);

  return {
    loading: ep.isLoading,
    error: ep.isError || !ep.data,
    showName: tv.data?.name ?? '',
    episodeName: ep.data?.name ?? '',
    cast,
    crew,
    guests,
  };
}
