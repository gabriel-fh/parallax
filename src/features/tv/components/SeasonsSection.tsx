import { router } from 'expo-router';
import { Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { SeasonSelector } from '@/src/features/media';
import type { SeasonSummary } from '@/src/data/api/types';

interface Props {
  tvId: number;
  seasons: SeasonSummary[];
}

export function SeasonsSection({ tvId, seasons }: Props) {
  const count = seasons.length;
  return (
    <Section
      title="Temporadas"
      count={`${count} ${count === 1 ? 'temporada' : 'temporadas'}`}
    >
      <SeasonSelector
        seasons={seasons}
        onSelect={(n) => router.push(routes.season(tvId, n))}
      />
    </Section>
  );
}
