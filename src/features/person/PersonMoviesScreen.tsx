import { View } from 'react-native';

import { MediaList } from '@/src/features/media';
import { ListHeader } from '@/src/shared/ui';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { MovieSummary } from '@/src/data/api/types';

import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonMoviesScreen() {
  const vm = usePersonViewModel(useIdParam());
  const items = vm.movies as unknown as MovieSummary[];

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <MediaList
        kind="movie"
        items={items}
        loading={vm.loading}
        error={vm.error}
        header={
          <ListHeader
            eyebrow="Filmes"
            title={vm.data?.name ?? ''}
            subtitle={
              items.length > 0
                ? `${items.length} ${items.length === 1 ? 'crédito' : 'créditos'}`
                : undefined
            }
          />
        }
        emptyTitle="Nenhum filme encontrado."
      />
    </View>
  );
}
