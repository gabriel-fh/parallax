import type { Credits } from '@/src/data/api/types';

export interface MovieCrewHighlights {
  director?: string;
  writers?: string;
  cinematographer?: string;
  composer?: string;
}

const WRITER_JOBS = new Set(['Screenplay', 'Writer', 'Story', 'Author']);

export function extractMovieCrew(credits?: Credits): MovieCrewHighlights {
  if (!credits) return {};
  const crew = credits.crew;
  return {
    director: crew.find((c) => c.job === 'Director')?.name,
    writers:
      crew
        .filter((c) => WRITER_JOBS.has(c.job))
        .slice(0, 3)
        .map((c) => c.name)
        .join(', ') || undefined,
    cinematographer: crew.find((c) => c.job === 'Director of Photography')?.name,
    composer: crew.find((c) => c.job === 'Original Music Composer' || c.job === 'Music')?.name,
  };
}
