import { useMemo } from 'react';
import { padTwo } from '@/src/shared/lib';
import type { SeasonDetail, TvDetail } from '@/src/data/api/types';

export interface EpisodeTarget {
  season: number;
  episode: number;
}

export interface EpisodeNav {
  prev?: EpisodeTarget;
  next?: EpisodeTarget;
}

export function useEpisodeNavigation(
  tv: TvDetail | undefined,
  season: SeasonDetail | undefined,
  seasonNum: number,
  episodeNum: number,
): EpisodeNav {
  return useMemo(() => {
    const seasons = (tv?.seasons ?? [])
      .filter((s) => s.season_number > 0 || s.episode_count > 0)
      .map((s) => ({ n: s.season_number, count: s.episode_count }))
      .sort((a, b) => a.n - b.n);

    const epCount = season?.episodes.length ?? 0;
    let prev: EpisodeTarget | undefined;
    let next: EpisodeTarget | undefined;

    if (episodeNum > 1) {
      prev = { season: seasonNum, episode: episodeNum - 1 };
    } else {
      const i = seasons.findIndex((s) => s.n === seasonNum);
      if (i > 0) {
        const ps = seasons[i - 1];
        prev = { season: ps.n, episode: Math.max(1, ps.count) };
      }
    }
    if (epCount > 0 && episodeNum < epCount) {
      next = { season: seasonNum, episode: episodeNum + 1 };
    } else if (epCount > 0) {
      const i = seasons.findIndex((s) => s.n === seasonNum);
      if (i >= 0 && i < seasons.length - 1) {
        next = { season: seasons[i + 1].n, episode: 1 };
      }
    }
    return { prev, next };
  }, [tv, season, seasonNum, episodeNum]);
}

export function formatEpisodeNavLabel(
  target: EpisodeTarget | undefined,
  currentSeason: number,
): string {
  if (!target) return '—';
  const ep = `Ep. ${padTwo(target.episode)}`;
  if (target.season !== currentSeason) return `T${target.season} · ${ep}`;
  return ep;
}
