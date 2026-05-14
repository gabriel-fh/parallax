import { View } from 'react-native';
import { router } from 'expo-router';
import { HorizontalScroll, SeeAllButton, SeeAllCard, Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { CastCard } from '@/src/features/media';
import type { CastMember } from '@/src/data/api/types';

interface Props {
  tvId: number;
  seasonNumber: number;
  episodeNumber: number;
  guests: CastMember[];
  preview?: number;
  cardSize?: number;
}

export function GuestStars({
  tvId,
  seasonNumber,
  episodeNumber,
  guests,
  preview = 10,
  cardSize = 110,
}: Props) {
  if (!guests || guests.length === 0) return null;
  const visible = guests.slice(0, preview);
  const remaining = guests.length - preview;
  const goTo = () =>
    router.push(routes.episodeCast(tvId, seasonNumber, episodeNumber));

  return (
    <Section title="Participações" count={String(guests.length)} spacing={40}>
      <HorizontalScroll gap={12}>
        {visible.map((g) => (
          <CastCard
            key={`${g.id}-${g.character}`}
            id={g.id}
            name={g.name}
            role={g.character}
            profilePath={g.profile_path}
            size={cardSize}
          />
        ))}
        {remaining > 0 ? (
          <SeeAllCard remaining={remaining} size={cardSize} onPress={goTo} />
        ) : null}
      </HorizontalScroll>
      {remaining > 0 ? (
        <View>
          <SeeAllButton label="Ver elenco completo" onPress={goTo} />
        </View>
      ) : null}
    </Section>
  );
}
