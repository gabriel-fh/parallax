import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { router } from 'expo-router';

import { palette, radii, spacing } from '@/src/shared/theme';
import { EmptyState, ListHeader, StickyHeader, Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

import { WatchNowRow } from './components/WatchNowRow';
import { useWatchNowViewModel } from './lib/useWatchNowViewModel';

export function WatchNowScreen() {
  const vm = useWatchNowViewModel();

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <StickyHeader scrollY={scrollY} back title="Para assistir agora" />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ListHeader
          showBack={false}
          eyebrow="Sua lista × seus streamings"
          title="Para assistir agora"
          subtitle={
            vm.available.length > 0
              ? `${vm.available.length} ${vm.available.length === 1 ? 'título disponível' : 'títulos disponíveis'}`
              : undefined
          }
        />

        {vm.needsSetup ? (
          <View>
            <EmptyState
              icon="tv"
              framed
              title="Configure seus serviços"
              description="Marque quais streamings você assina para cruzarmos com a sua lista."
            />
            <Pressable
              onPress={() => router.push(routes.services)}
              style={({ pressed }) => [styles.setupBtn, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
            >
              <Text variant="caption" style={{ color: palette.bg }}>
                Escolher serviços
              </Text>
            </Pressable>
          </View>
        ) : vm.watchlistEmpty ? (
          <EmptyState
            icon="bookmark"
            framed
            title='Nada em "quero ver"'
            description="Adicione títulos à sua lista para descobrir o que já está nos seus streamings."
          />
        ) : vm.loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={palette.textSecondary} />
          </View>
        ) : vm.available.length === 0 ? (
          <EmptyState
            icon="cloud-off"
            framed
            title="Nada por enquanto"
            description="Nenhum título da sua lista está incluso nos seus serviços agora."
          />
        ) : (
          <View style={{ marginTop: spacing.gap }}>
            {vm.available.map((data) => (
              <WatchNowRow key={`${data.item.kind}-${data.item.id}`} data={data} />
            ))}
            {vm.unavailableCount > 0 ? (
              <Text variant="small" style={styles.footerNote}>
                {vm.unavailableCount}{' '}
                {vm.unavailableCount === 1
                  ? 'título da sua lista não está'
                  : 'títulos da sua lista não estão'}{' '}
                nos seus serviços.
              </Text>
            ) : null}
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  setupBtn: {
    alignSelf: 'center',
    backgroundColor: palette.text,
    paddingHorizontal: spacing.block,
    paddingVertical: 12,
    borderRadius: radii.pill,
    marginTop: spacing.block,
  },
  loading: { paddingTop: 80, alignItems: 'center' },
  footerNote: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.block,
    textAlign: 'center',
    color: palette.textMuted,
  },
});
