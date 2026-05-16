import { MonogramHeader } from '@/src/features/media';
import { episodeLabel, formatDate, formatRuntime } from '@/src/shared/lib';
import type { EpisodeDetail } from '@/src/data/api/types';

interface Props {
  episode: EpisodeDetail;
  seasonNum: number;
  episodeNum: number;
}

export function EpisodeHero({ episode, seasonNum, episodeNum }: Props) {
  return (
    <MonogramHeader
      monogramSize={56}
      monogram={`T${String(seasonNum).padStart(2, '0')} · Ep. ${String(episodeNum).padStart(2, '0')}`}
      title={episode.name || `Episódio ${episodeNum}`}
      meta={{
        date: formatDate(episode.air_date),
        runtime: episode.runtime ? formatRuntime(episode.runtime) : null,
        rating: episode.vote_average,
      }}
    />
  );
}

export { episodeLabel };
