import { View } from 'react-native';
import { router } from 'expo-router';
import { HorizontalScroll, SeeAllButton, SeeAllCard, Section } from '@/src/shared/ui';
import { CastCard } from './CastCard';
import { normalizeCast, routes, type NormalizedCreditMember } from '@/src/shared/lib';
import type { MediaKind } from '@/src/data/api/types';

interface CastInput {
  id: number;
  name: string;
  profile_path: string | null;
  character?: string;
  roles?: { character: string }[];
}

interface Props {
  kind: MediaKind;
  id: number;
  cast: CastInput[];
  preview?: number;
  cardSize?: number;
}

export function CastRail({ kind, id, cast, preview = 10, cardSize = 110 }: Props) {
  if (!cast || cast.length === 0) return null;
  const normalized = normalizeCast(cast);
  const visible = normalized.slice(0, preview);
  const remaining = normalized.length - preview;
  const onSeeAll = () => router.push(routes.mediaCast(kind, id));

  return (
    <Section title="Elenco" count={String(normalized.length)}>
      <HorizontalScroll gap={12}>
        {visible.map((c, i) => (
          <Member key={`${c.id}-${c.role}-${i}`} m={c} size={cardSize} />
        ))}
        {remaining > 0 ? (
          <SeeAllCard remaining={remaining} size={cardSize} onPress={onSeeAll} />
        ) : null}
      </HorizontalScroll>
      {remaining > 0 ? (
        <View>
          <SeeAllButton label="Ver elenco completo" onPress={onSeeAll} />
        </View>
      ) : null}
    </Section>
  );
}

function Member({ m, size }: { m: NormalizedCreditMember; size: number }) {
  return <CastCard id={m.id} name={m.name} role={m.role} profilePath={m.profile_path} size={size} />;
}
