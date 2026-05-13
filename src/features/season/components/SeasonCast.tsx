import { View } from 'react-native';
import { router } from 'expo-router';
import { HorizontalScroll, SeeAllButton, SeeAllCard, Section } from '@/src/shared/ui';
import { CastCard } from '@/src/features/media';
import { normalizeCast } from '@/src/shared/lib';

interface Props {
  tvId: number;
  seasonNumber: number;
  cast: Parameters<typeof normalizeCast>[0];
  preview?: number;
  cardSize?: number;
}

export function SeasonCast({ tvId, seasonNumber, cast, preview = 10, cardSize = 110 }: Props) {
  if (!cast || cast.length === 0) return null;
  const normalized = normalizeCast(cast);
  const visible = normalized.slice(0, preview);
  const remaining = normalized.length - preview;
  const goTo = () => router.push(`/cast/season/${tvId}/${seasonNumber}` as any);

  return (
    <Section title="Elenco da temporada" count={String(normalized.length)} spacing={40}>
      <HorizontalScroll gap={12}>
        {visible.map((c, i) => (
          <CastCard
            key={`${c.id}-${c.role}-${i}`}
            id={c.id}
            name={c.name}
            role={c.role}
            profilePath={c.profile_path}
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
