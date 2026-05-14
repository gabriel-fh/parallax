import { useTvDetail, useTvEpisode, useTvSeason } from '@/src/data/queries';
import { useEpisodeNavigation, type EpisodeNav } from './useEpisodeNavigation';
import type {
  CastMember,
  EpisodeDetail,
  SeasonDetail,
  TvDetail,
} from '@/src/data/api/types';

export interface EpisodeViewModel {
  loading: boolean;
  error: boolean;
  tv?: TvDetail;
  season?: SeasonDetail;
  episode?: EpisodeDetail;
  guests: CastMember[];
  nav: EpisodeNav;
}

export function useEpisodeViewModel(
  tvId: number,
  seasonNum: number,
  episodeNum: number,
): EpisodeViewModel {
  const tv = useTvDetail(tvId);
  const season = useTvSeason(tvId, seasonNum);
  const ep = useTvEpisode(tvId, seasonNum, episodeNum);

  const nav = useEpisodeNavigation(tv.data, season.data, seasonNum, episodeNum);

  return {
    loading: ep.isLoading,
    error: ep.isError,
    tv: tv.data,
    season: season.data,
    episode: ep.data,
    guests: ep.data?.guest_stars ?? [],
    nav,
  };
}
