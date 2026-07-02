import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { palette, radii, spacing } from '@/src/shared/theme';
import { ListHeader, Skeleton, StickyHeader } from '@/src/shared/ui';

import { MyServicesSection } from './components/MyServicesSection';
import { RegionRow } from './components/RegionRow';
import { useServicesViewModel } from './lib/useServicesViewModel';

export function ServicesScreen() {
  const vm = useServicesViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Meus serviços" />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ListHeader
          showBack={false}
          eyebrow="Onde você assiste"
          title="Meus serviços"
          subtitle={
            vm.myProviderIds.length > 0
              ? `${vm.myProviderIds.length} ${vm.myProviderIds.length === 1 ? 'selecionado' : 'selecionados'}`
              : undefined
          }
        />

        <RegionRow value={vm.watchRegion} onChange={vm.setWatchRegion} />

        {vm.loading ? (
          <View style={styles.skeletonGrid}>
            {Array.from({ length: 12 }).map((_, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <Skeleton width={52} height={52} radius={radii.md} />
                <Skeleton width={44} height={10} />
              </View>
            ))}
          </View>
        ) : (
          <MyServicesSection
            providers={vm.providers}
            selectedIds={vm.myProviderIds}
            onToggle={vm.toggleProvider}
          />
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.row,
    paddingHorizontal: spacing.screen,
    marginTop: spacing.section,
  },
});
