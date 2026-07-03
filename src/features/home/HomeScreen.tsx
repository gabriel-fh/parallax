import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { fonts, palette } from '@/src/shared/theme';
import { ErrorState, IconButton, Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { useTabScrollToTop } from '@/src/stores/tabScroll';
import { MediaKindToggle } from '@/src/features/media';

import { HomeTopBar } from './components/HomeTopBar';
import { TrendingWindowToggle } from './components/TrendingWindowToggle';
import { HomeHeroSlot } from './components/HomeHeroSlot';
import { GenreChipsSection } from './components/GenreChipsSection';
import { RecentlyViewedSection } from './components/RecentlyViewedSection';
import { HomeRailSection } from './components/HomeRailSection';
import { PopularPeopleSection } from './components/PopularPeopleSection';
import { useHomeData } from './lib/useHomeData';

const STICKY_CONTENT_H = 52;
const FADE_START = 44;
const FADE_END = 88;

export function HomeScreen() {
  const vm = useHomeData();
  const insets = useSafeAreaInsets();
  const STICKY_H = STICKY_CONTENT_H + insets.top;

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useTabScrollToTop('home', () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const stickyBgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [FADE_START, FADE_END], [0, 1], Extrapolation.CLAMP),
  }));

  const stickyTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [FADE_START + 12, FADE_END], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [FADE_START, FADE_END],
          [8, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  if (vm.trending.error) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, justifyContent: 'center' }}>
        <ErrorState />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* ── STICKY HEADER ─────────────────────────────────────────── */}
      <View
        style={[styles.stickyHeader, { height: STICKY_H, paddingTop: insets.top }]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }, stickyBgStyle]}
          pointerEvents="none"
        >
          <View style={styles.stickyBorder} />
        </Animated.View>

        <View style={styles.stickyRow}>
          <Animated.View style={[{ flex: 1 }, stickyTitleStyle]} pointerEvents="none">
            <Text numberOfLines={1} style={styles.stickyTitle}>
              O que vamos ver?
            </Text>
          </Animated.View>
          <Animated.View style={stickyBgStyle}>
            <IconButton
              icon="search"
              onPress={() => router.push(routes.explore)}
              accessibilityLabel="Buscar"
            />
          </Animated.View>
        </View>
      </View>

      {/* ── SCROLLABLE CONTENT ────────────────────────────────────── */}
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <HomeTopBar />

        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: 18 }}>
          <MediaKindToggle />
        </Animated.View>

        <TrendingWindowToggle value={vm.trendingWindow} onChange={vm.setTrendingWindow} />
        <HomeHeroSlot items={vm.trending.items} loading={vm.trending.loading} />

        <RecentlyViewedSection entries={vm.recentlyViewed} />

        <GenreChipsSection genres={vm.genres} kind={vm.mediaKind === 'tv' ? 'tv' : 'movie'} />

        {vm.rails.map((rail) => (
          <HomeRailSection key={rail.title} kind={vm.mediaKind} {...rail} />
        ))}

        <PopularPeopleSection people={vm.people.items} loading={vm.people.loading} />

        <View style={{ height: 60 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },

  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  stickyBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
  },
  stickyRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  stickyTitle: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.text,
    letterSpacing: -0.3,
  },
  scroll: { flex: 1 },
});
