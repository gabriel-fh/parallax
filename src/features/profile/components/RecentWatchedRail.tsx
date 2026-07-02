import { ScrollView } from 'react-native';
import { PosterCard } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import { spacing } from '@/src/shared/theme';
import type { LibraryEntry } from '@/src/stores/library';

interface Props {
  entries: LibraryEntry[];
}

/** Trilho com os últimos títulos marcados como assistidos (com nota). */
export function RecentWatchedRail({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Assistidos recentemente">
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
            personalRating={entry.rating}
            width={110}
          />
        ))}
      </ScrollView>
    </Section>
  );
}
