import { useMemo } from 'react';
import type { EpisodeSummary } from '@/src/data/api/types';

export interface SeasonAggregates {
  averageRating: number | null;
  totalRuntime: number;
  finale: string | null;
}

export function useSeasonAggregates(episodes?: EpisodeSummary[]): SeasonAggregates {
  return useMemo(() => {
    const list = episodes ?? [];
    const rated = list.filter((e) => e.vote_average > 0);
    const averageRating = rated.length
      ? rated.reduce((s, e) => s + e.vote_average, 0) / rated.length
      : null;
    const totalRuntime = list.reduce((s, e) => s + (e.runtime ?? 0), 0);
    const finale = list[list.length - 1]?.air_date ?? null;
    return { averageRating, totalRuntime, finale };
  }, [episodes]);
}
