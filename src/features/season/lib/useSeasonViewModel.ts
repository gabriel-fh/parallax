import { useTvDetail, useTvSeason } from '@/src/data/queries';
import { useSeasonAggregates, type SeasonAggregates } from './useSeasonAverages';
import { useSeasonNavigation, type SeasonNav } from './useSeasonNavigation';
import type { CastMember, SeasonDetail, TvDetail } from '@/src/data/api/types';

export interface SeasonViewModel {
  loading: boolean;
  error: boolean;
  tv?: TvDetail;
  season?: SeasonDetail;
  cast: CastMember[];
  aggregates: SeasonAggregates;
  nav: SeasonNav;
}

export function useSeasonViewModel(tvId: number, seasonNum: number): SeasonViewModel {
  const tv = useTvDetail(tvId);
  const season = useTvSeason(tvId, seasonNum);

  const aggregates = useSeasonAggregates(season.data?.episodes);
  const nav = useSeasonNavigation(tv.data?.seasons, seasonNum);

  return {
    loading: season.isLoading,
    error: season.isError,
    tv: tv.data,
    season: season.data,
    cast: season.data?.credits?.cast ?? [],
    aggregates,
    nav,
  };
}
