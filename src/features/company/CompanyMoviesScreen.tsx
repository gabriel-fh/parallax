import { useMemo } from 'react';
import { View } from 'react-native';

import { useCompanyDetail, useInfiniteCompanyMovies } from '@/src/data/queries';
import { MediaList, MediaListHeader } from '@/src/features/media';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { MovieSummary } from '@/src/data/api/types';

export function CompanyMoviesScreen() {
  const id = useIdParam();
  const detail = useCompanyDetail(id);
  const query = useInfiniteCompanyMovies(id);

  const items = useMemo<MovieSummary[]>(
    () => query.data?.pages.flatMap((p) => p.results) ?? [],
    [query.data],
  );

  const total = query.data?.pages[0]?.total_results ?? items.length;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="movie"
        items={items}
        loading={query.isLoading}
        error={query.isError}
        hasMore={!!query.hasNextPage}
        isFetchingMore={query.isFetchingNextPage}
        onEndReached={query.fetchNextPage}
        header={
          <MediaListHeader
            eyebrow="Filmes"
            title={detail.data?.name ?? ''}
            subtitle={total > 0 ? `${total} ${total === 1 ? 'título' : 'títulos'}` : undefined}
          />
        }
        emptyTitle="Nenhum filme encontrado."
      />
    </View>
  );
}
