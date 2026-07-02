import { ScrollView } from 'react-native';
import { PosterCard } from '@/src/features/media';
import { Section } from '@/src/shared/ui';
import { spacing } from '@/src/shared/theme';
import type { HistoryEntry } from '@/src/stores/history';

interface Props {
  entries: HistoryEntry[];
}

const MAX = 12;

/** Trilho com os últimos títulos abertos pelo usuário. */
export function RecentlyViewedSection({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Vistos recentemente">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.screen }}
      >
        {entries.slice(0, MAX).map((entry) => (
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
