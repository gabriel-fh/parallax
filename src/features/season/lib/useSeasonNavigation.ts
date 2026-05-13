import { useMemo } from 'react';
import type { SeasonSummary } from '@/src/data/api/types';

export interface SeasonNav {
  prev?: number;
  next?: number;
}

export function useSeasonNavigation(
  seasons: SeasonSummary[] | undefined,
  current: number,
): SeasonNav {
  return useMemo(() => {
    const list = (seasons ?? [])
      .filter((s) => s.season_number > 0 || s.episode_count > 0)
      .map((s) => s.season_number)
      .sort((a, b) => a - b);
    const idx = list.indexOf(current);
    return {
      prev: idx > 0 ? list[idx - 1] : undefined,
      next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined,
    };
  }, [seasons, current]);
}
