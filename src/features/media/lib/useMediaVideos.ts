import { useMemo } from 'react';
import type { Video, Videos } from '@/src/data/api/types';

export interface MediaVideos {
  all: Video[];
  trailers: Video[];
  clips: Video[];
}

const PRIMARY_TYPES = new Set(['Trailer', 'Teaser']);

export function useMediaVideos(videos?: Videos): MediaVideos {
  return useMemo(() => {
    const all = videos?.results.filter((v) => v.site === 'YouTube') ?? [];
    const trailers = all.filter((v) => PRIMARY_TYPES.has(v.type));
    const clips = all.filter((v) => !PRIMARY_TYPES.has(v.type));
    return { all, trailers, clips };
  }, [videos]);
}
