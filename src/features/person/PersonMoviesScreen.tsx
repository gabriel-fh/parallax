import { View } from 'react-native';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { MediaList } from '@/src/features/media';
import { ListHeader, StickyHeader } from '@/src/shared/ui';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import type { MovieSummary } from '@/src/data/api/types';

import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonMoviesScreen() {
  const vm = usePersonViewModel(useIdParam());
  const items = vm.movies as unknown as MovieSummary[];

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title={vm.data?.name ?? ''} />
      <MediaList
        kind="movie"
        items={items}
        loading={vm.loading}
        error={vm.error}
        onScroll={onScroll}
        header={
          <ListHeader
            showBack={false}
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
