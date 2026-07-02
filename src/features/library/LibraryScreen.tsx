import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { palette, spacing } from '@/src/shared/theme';
import { PillGroup, StatBar, StickyHeader, Text, type PillOption } from '@/src/shared/ui';
import { LibraryHeader } from './components/LibraryHeader';
import { LibraryGrid } from './components/LibraryGrid';
import { LibraryEmpty } from './components/LibraryEmpty';
import { LibraryToolbar } from './components/LibraryToolbar';
import { HistoryList } from './components/HistoryList';
import { RouletteModal } from './components/RouletteModal';
import { useLibraryViewModel, type LibrarySegment } from './lib/useLibraryViewModel';

export function LibraryScreen() {
  const vm = useLibraryViewModel();
  const [rouletteOpen, setRouletteOpen] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const segments: PillOption<LibrarySegment>[] = [
    { value: 'watchlist', label: 'Quero ver', count: vm.counts.watchlist },
    { value: 'watched', label: 'Assistidos', count: vm.counts.watched },
    { value: 'favorites', label: 'Favoritos', count: vm.counts.favorites },
    { value: 'history', label: 'Histórico', count: vm.counts.history },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} title="Biblioteca" />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <LibraryHeader />

        <PillGroup
          options={segments}
          value={vm.segment}
          onChange={vm.setSegment}
          style={{ marginTop: 18 }}
        />

        {vm.items.length > 0 && vm.segment !== 'history' ? (
          <View style={{ marginTop: 4 }}>
            <StatBar items={vm.stats} withDividers />
          </View>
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
          <LibraryEmpty segment={vm.segment} />
        ) : vm.segment === 'history' ? (
          <HistoryList items={vm.items} />
        ) : (
          <LibraryGrid items={vm.items} />
        )}
      </Animated.ScrollView>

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
    marginTop: 14,
  },
});
