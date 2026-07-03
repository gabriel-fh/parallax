import { router } from 'expo-router';
import { Section } from '@/src/shared/ui';
import { prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { SeasonSelector } from '@/src/features/media';
import type { SeasonSummary } from '@/src/data/api/types';

interface Props {
  tvId: number;
  seasons: SeasonSummary[];
}

export function SeasonsSection({ tvId, seasons }: Props) {
  const count = seasons.length;

  const onSelect = (n: number) => {
    const s = seasons.find((ss) => ss.season_number === n);
    if (s) {
      const small = buildImageUrl(s.poster_path, 'w300');
      rememberPlaceholder('season', `${tvId}-${n}`, small);
      prefetchImages([small, buildImageUrl(s.poster_path, heroBackdropSize)]);
    }
    router.push(routes.season(tvId, n));
  };

  return (
    <Section
      title="Temporadas"
      count={`${count} ${count === 1 ? 'temporada' : 'temporadas'}`}
    >
      <SeasonSelector seasons={seasons} onSelect={onSelect} />
    </Section>
  );
}
