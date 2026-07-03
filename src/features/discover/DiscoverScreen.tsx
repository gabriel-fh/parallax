import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import {
  ListHeader,
  Pill,
  StickyHeader,
  Text,
  type AppBottomSheetRef,
} from '@/src/shared/ui';
import { MediaList } from '@/src/features/media';

import { FiltersSheet } from './components/FiltersSheet';
import { useDiscoverViewModel } from './lib/useDiscoverViewModel';

export function DiscoverScreen() {
  const vm = useDiscoverViewModel();
  const filtersSheet = useRef<AppBottomSheetRef>(null);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const filterButton = (
    <Pressable
      onPress={() => filtersSheet.current?.present()}
      accessibilityRole="button"
      accessibilityLabel="Abrir filtros"
      style={({ pressed }) => [styles.filterBtn, pressed && { opacity: 0.7 }]}
    >
      <Feather name="sliders" size={15} color={palette.text} />
      <Text variant="caption" style={{ color: palette.text }}>
        Filtros
      </Text>
      {vm.activeFilterCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{vm.activeFilterCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );

  const header = (
    <View>
      <ListHeader showBack={false} eyebrow="Busca avançada" title="Descobrir" />
      <View style={styles.kindRow}>
        <Pill label="Filmes" active={vm.kind === 'movie'} onPress={() => vm.setKind('movie')} />
        <Pill label="Séries" active={vm.kind === 'tv'} onPress={() => vm.setKind('tv')} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Descobrir" right={filterButton} />

      <MediaList
        kind={vm.kind}
        items={vm.items}
        loading={vm.loading}
        error={vm.error}
        hasMore={vm.hasMore}
        isFetchingMore={vm.isFetchingMore}
        onEndReached={vm.fetchMore}
        onScroll={onScroll}
        header={header}
        emptyTitle="Nada encontrado com esses filtros."
      />

      <FiltersSheet
        ref={filtersSheet}
        genres={vm.genres}
        onClose={() => filtersSheet.current?.dismiss()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.row,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: palette.bg,
    includeFontPadding: false,
  },
  kindRow: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
    marginBottom: spacing.gap,
  },
});
