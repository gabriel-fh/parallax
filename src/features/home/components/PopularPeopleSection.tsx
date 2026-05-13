import { ScrollView, View } from 'react-native';
import { Section } from '@/src/shared/ui';
import { CastCard, LoaderRail } from '@/src/features/media';
import type { PersonSummary } from '@/src/data/api/types';

interface Props {
  people?: PersonSummary[];
  loading?: boolean;
  max?: number;
}

export function PopularPeopleSection({ people, loading, max = 16 }: Props) {
  return (
    <Section title="Pessoas" spacing={40}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        {loading ? (
          <LoaderRail count={6} width={120} />
        ) : (
          people?.slice(0, max).map((p) => (
            <View key={`${p.id}-${p.name}`} style={{ marginRight: 14 }}>
              <CastCard
                id={p.id}
                name={p.name}
                role={p.known_for_department ?? ''}
                profilePath={p.profile_path}
                size={120}
              />
            </View>
          ))
        )}
      </ScrollView>
    </Section>
  );
}
