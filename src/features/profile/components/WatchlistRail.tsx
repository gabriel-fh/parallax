import { ScrollView } from 'react-native';
import { router } from 'expo-router';

import { PosterCard } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { spacing } from '@/src/shared/theme';
import type { LibraryEntry } from '@/src/stores/library';

interface Props {
  entries: LibraryEntry[];
}

/** Próximos títulos da lista "quero ver" do usuário. */
export function WatchlistRail({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Na sua lista" onSeeAll={() => router.push(routes.library)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.screen }}
      >
        {entries.map((entry) => (
          <PosterCard
            key={`${entry.kind}-${entry.id}`}
            id={entry.id}
            kind={entry.kind}
            title={entry.snapshot.title}
            posterPath={entry.snapshot.posterPath}
            backdropPath={entry.snapshot.backdropPath}
            year={entry.snapshot.date}
            rating={entry.snapshot.voteAverage}
            width={110}
          />
        ))}
      </ScrollView>
    </Section>
  );
}
