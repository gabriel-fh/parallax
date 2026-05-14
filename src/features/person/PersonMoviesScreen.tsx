import { useMemo } from 'react';
import { View } from 'react-native';

import { MediaList, MediaListHeader } from '@/src/features/media';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { MovieSummary } from '@/src/data/api/types';

import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonMoviesScreen() {
  const vm = usePersonViewModel(useIdParam());

  /* Dedup credits that appear both as cast & crew on the same project. We
     also sort by popularity to mirror TMDB's "known for" ordering and so the
     most relevant titles surface first as the user scrolls. */
  const items = useMemo<MovieSummary[]>(() => {
    const seen = new Set<number>();
    const result: MovieSummary[] = [];
    for (const m of vm.movies) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      result.push(m as unknown as MovieSummary);
    }
    return result.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  }, [vm.movies]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="movie"
        items={items}
        loading={vm.loading}
        error={vm.error}
        header={
          <MediaListHeader
            eyebrow="Filmes"
            title={vm.data?.name ?? ''}
            subtitle={items.length > 0 ? `${items.length} ${items.length === 1 ? 'crédito' : 'créditos'}` : undefined}
          />
        }
        emptyTitle="Nenhum filme encontrado."
      />
    </View>
  );
}
