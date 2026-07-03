import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { palette, spacing } from '@/src/shared/theme';
import { EmptyState, StickyHeader, Text, type AppBottomSheetRef } from '@/src/shared/ui';
import { useTabScrollToTop } from '@/src/stores/tabScroll';
import { LibraryHeader } from './components/LibraryHeader';
import { LibraryGrid } from './components/LibraryGrid';
import { LibraryEmpty } from './components/LibraryEmpty';
import { LibrarySignedOut } from './components/LibrarySignedOut';
import { LibrarySegments, type SegmentOption } from './components/LibrarySegments';
import { LibraryFilterBar } from './components/LibraryFilterBar';
import { LibraryFiltersSheet } from './components/LibraryFiltersSheet';
import { LibraryToolbar } from './components/LibraryToolbar';
import { HistoryList } from './components/HistoryList';
import { RouletteModal } from './components/RouletteModal';
import { useLibraryViewModel } from './lib/useLibraryViewModel';

export function LibraryScreen() {
  const vm = useLibraryViewModel();
  const [rouletteOpen, setRouletteOpen] = useState(false);
  const filtersSheet = useRef<AppBottomSheetRef>(null);

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useTabScrollToTop('collection', () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const segments: SegmentOption[] = [
    { value: 'watchlist', label: 'Quero ver', count: vm.counts.watchlist },
    { value: 'watched', label: 'Assistidos', count: vm.counts.watched },
    { value: 'favorites', label: 'Favoritos', count: vm.counts.favorites },
    { value: 'history', label: 'Histórico', count: vm.counts.history },
  ];

  const filteredToEmpty = vm.hasActiveFilters && vm.counts[vm.segment] > 0;

  // Visitante: empty state com call-to-action no lugar do conteúdo
  if (!vm.isSignedIn) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg }}>
        <StickyHeader scrollY={scrollY} title="Biblioteca" />
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        >
          <LibraryHeader totalCount={0} />
          <LibrarySignedOut />
        </Animated.ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} title="Biblioteca" />

      <Animated.ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <LibraryHeader totalCount={vm.totalCount} />

        <View style={{ marginTop: spacing.block }}>
          <LibrarySegments options={segments} value={vm.segment} onChange={vm.setSegment} />
        </View>

        {vm.counts[vm.segment] > 0 ? (
          <LibraryFilterBar
            kindFilter={vm.kindFilter}
            onKindChange={vm.setKindFilter}
            filtersActive={vm.genreFilter !== null || vm.minRating !== null}
            onOpenFilters={() => filtersSheet.current?.present()}
          />
        ) : null}

        {vm.segment === 'watchlist' && vm.items.length > 0 ? (
          <LibraryToolbar
            onRoulette={() => setRouletteOpen(true)}
            rouletteEnabled={vm.items.length > 1}
          />
        ) : null}

        {vm.segment === 'history' && vm.items.length > 0 ? (
          <Pressable
            onPress={vm.clearHistory}
            hitSlop={8}
            style={({ pressed }) => [styles.clearRow, pressed && { opacity: 0.7 }]}
          >
            <Text variant="caption" style={{ color: palette.textMuted }}>
              Limpar histórico
            </Text>
          </Pressable>
        ) : null}

        {vm.items.length === 0 ? (
          filteredToEmpty ? (
            <View>
              <EmptyState
                icon="filter"
                framed
                title="Nada com esses filtros"
                description="Ajuste o tipo, gênero ou nota para ver seus títulos."
              />
              <Pressable
                onPress={vm.clearFilters}
                hitSlop={8}
                style={({ pressed }) => [styles.clearFiltersRow, pressed && { opacity: 0.7 }]}
              >
                <Text variant="caption" style={{ color: palette.text }}>
                  Limpar filtros
                </Text>
              </Pressable>
            </View>
          ) : (
            <LibraryEmpty segment={vm.segment} />
          )
        ) : vm.segment === 'history' ? (
          <HistoryList items={vm.items} onRemove={vm.removeFromHistory} />
        ) : (
          <LibraryGrid items={vm.items} />
        )}
      </Animated.ScrollView>

      <LibraryFiltersSheet
        ref={filtersSheet}
        genreOptions={vm.genreOptions}
        genreFilter={vm.genreFilter}
        onGenreChange={vm.setGenreFilter}
        minRating={vm.minRating}
        onMinRatingChange={vm.setMinRating}
        hasActiveFilters={vm.hasActiveFilters}
        onClear={vm.clearFilters}
      />

      <RouletteModal
        visible={rouletteOpen}
        items={vm.items}
        onClose={() => setRouletteOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  clearRow: {
    alignSelf: 'flex-end',
    paddingHorizontal: spacing.screen,
    marginTop: spacing.row,
  },
  clearFiltersRow: {
    alignSelf: 'center',
    marginTop: spacing.row,
  },
});
