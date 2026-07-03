import { ScrollView } from 'react-native';
import { spacing } from '@/src/shared/theme';
import type { MediaKind } from '@/src/data/api/types';
import type { MediaSnapshot } from '@/src/stores/library';
import { PosterCard } from './PosterCard';
import { RAIL_POSTER_WIDTH } from './PosterRail';

/** Forma mínima aceita — entradas da biblioteca e do histórico se encaixam. */
export interface SnapshotRailEntry {
  id: number;
  kind: MediaKind;
  snapshot: MediaSnapshot;
  /** Nota pessoal (badge no poster, quando presente). */
  rating?: number;
}

interface Props {
  entries: SnapshotRailEntry[];
  max?: number;
}


/**
 * Trilho horizontal de posters a partir de snapshots locais (biblioteca ou
 * histórico) — mesmo card e tamanho em todas as telas que o usam.
 */
export function SnapshotRail({ entries, max = 12 }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.screen }}
    >
      {entries.slice(0, max).map((entry) => (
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
          width={RAIL_POSTER_WIDTH}
        />
      ))}
    </ScrollView>
  );
}
