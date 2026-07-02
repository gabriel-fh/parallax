import { View } from 'react-native';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { MediaList } from '@/src/features/media';
import { ListHeader, StickyHeader } from '@/src/shared/ui';
import { useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';

import { useCompanyTvListViewModel } from './lib/useCompanyTvListViewModel';

export function CompanyTvScreen() {
  const vm = useCompanyTvListViewModel(useIdParam());

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title={vm.name} />
      <MediaList
        kind="tv"
        items={vm.items}
        loading={vm.loading}
        error={vm.error}
        hasMore={vm.hasMore}
        isFetchingMore={vm.isFetchingMore}
        onEndReached={vm.fetchMore}
        onScroll={onScroll}
        header={
          <ListHeader
            showBack={false}
            eyebrow="Séries"
            title={vm.name}
            subtitle={vm.total > 0 ? `${vm.total} ${vm.total === 1 ? 'título' : 'títulos'}` : undefined}
          />
        }
        emptyTitle="Nenhuma série encontrada."
      />
    </View>
  );
}
