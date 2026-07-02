import { StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@/src/shared/theme';
import { SearchBar } from './components/SearchBar';
import { SearchHeader } from './components/SearchHeader';
import { SearchResults } from './components/SearchResults';
import { SearchDiscover } from './components/SearchDiscover';
import { RecentSearches } from './components/RecentSearches';
import { useSearch } from './lib/useSearch';

export function SearchScreen() {
  const insets = useSafeAreaInsets();

  // Sticky header height: insets + searchbar marginTop(18) + height(46) + paddingBottom(20)
  const STICKY_H = insets.top + 84;
  const FADE_START = insets.top + 16;
  const FADE_END = FADE_START + 56;

  const {
    query,
    setQuery,
    debouncedQuery,
    isSearching,
    loading,
    error,
    items,
    hasMore,
    isFetchingMore,
    fetchMore,
  } = useSearch();

  const scrollY = useSharedValue(0);
  const forced = useSharedValue(0);

  useEffect(() => {
    forced.value = withTiming(isSearching ? 1 : 0, { duration: 180 });
  }, [isSearching]);

  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const stickyStyle = useAnimatedStyle(() => {
    const byScroll = interpolate(scrollY.value, [FADE_START, FADE_END], [0, 1], Extrapolation.CLAMP);
    return { opacity: Math.max(byScroll, forced.value) };
  });

  return (
    <View style={styles.root}>
      {/* ── STICKY HEADER ─────────────────────────────────────────── */}
      <Animated.View
        style={[styles.stickyHeader, { paddingTop: insets.top }, stickyStyle]}
        pointerEvents="box-none"
      >
        <SearchBar value={query} onChange={setQuery} />
        <View style={styles.border} />
      </Animated.View>

      {isSearching ? (
        <View style={[styles.results, { paddingTop: STICKY_H }]}>
          <SearchResults
            loading={loading}
            error={error}
            data={items}
            hasMore={hasMore}
            isFetchingMore={isFetchingMore}
            onEndReached={fetchMore}
            resetKey={debouncedQuery}
          />
        </View>
      ) : (
        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <SearchHeader />
          <SearchBar value={query} onChange={setQuery} />
          <RecentSearches onSelect={setQuery} />
          <SearchDiscover />
        </Animated.ScrollView>
      )}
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
    backgroundColor: palette.bg,
  },
  border: {
    marginTop: 8,
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
  },
  results: { flex: 1 },
});
