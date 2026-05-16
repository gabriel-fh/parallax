import { MonogramHeader } from '@/src/features/media';
import { formatRating, formatYear, seasonLabel } from '@/src/shared/lib';
import type { SeasonDetail } from '@/src/data/api/types';

interface Props {
  season: SeasonDetail;
  averageRating?: number | null;
}

export function SeasonHero({ season, averageRating }: Props) {
  return (
    <MonogramHeader
      monogram={seasonLabel(season.season_number)}
      title={season.name}
      meta={{
        date: formatYear(season.air_date),
        episodes: `${season.episodes.length} ep.`,
        rating: averageRating ?? undefined,
      }}
    />
  );
}

export const formatSeasonRating = formatRating;
