import { View } from 'react-native';

import { MediaList } from '@/src/features/media';
import { ListHeader } from '@/src/shared/ui';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';

import { useCompanyMoviesListViewModel } from './lib/useCompanyMoviesListViewModel';

export function CompanyMoviesScreen() {
  const vm = useCompanyMoviesListViewModel(useIdParam());

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="movie"
        items={vm.items}
        loading={vm.loading}
        error={vm.error}
        hasMore={vm.hasMore}
        isFetchingMore={vm.isFetchingMore}
        onEndReached={vm.fetchMore}
        header={
          <ListHeader
            eyebrow="Filmes"
            title={vm.name}
            subtitle={vm.total > 0 ? `${vm.total} ${vm.total === 1 ? 'título' : 'títulos'}` : undefined}
          />
        }
        emptyTitle="Nenhum filme encontrado."
      />
    </View>
  );
}
