import { StyleSheet, View } from 'react-native';
import { useEffect, useRef } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, palette, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { useTabScrollToTop } from '@/src/stores/tabScroll';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { SearchDiscover } from './components/SearchDiscover';
import { RecentSearches } from './components/RecentSearches';
import { useSearch } from './lib/useSearch';

/** Altura do bloco de título (h1 32 + margem 4 + subtítulo 16) que colapsa durante a busca. */
const TITLE_H = 52;

export function SearchScreen() {
  const insets = useSafeAreaInsets();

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

  /* Rola a descoberta ao topo no re-toque da aba; a lista de resultados
     cuida do próprio scroll dentro de SearchResults. */
  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useTabScrollToTop('search', () => scrollRef.current?.scrollTo({ y: 0, animated: true }));

  /* O TextInput vive fora de qualquer ramo condicional: trocar entre
     descoberta e resultados nunca o desmonta — o teclado permanece aberto. */
  const collapse = useSharedValue(0);
  useEffect(() => {
    collapse.value = withTiming(isSearching ? 1 : 0, { duration: motion.swift });
  }, [isSearching, collapse]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(collapse.value, [0, 0.6], [1, 0], Extrapolation.CLAMP),
    height: interpolate(collapse.value, [0, 1], [TITLE_H, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.row }]}>
        <Animated.View style={[styles.titleBlock, titleStyle]}>
          <Text variant="h1">Buscar</Text>
          <Text variant="small" style={{ marginTop: 4 }}>
            Filmes, séries, pessoas e coleções
          </Text>
        </Animated.View>
        <SearchBar value={query} onChange={setQuery} />
        <View style={styles.border} />
      </View>

      {isSearching ? (
        <SearchResults
          loading={loading}
          error={error}
          data={items}
          hasMore={hasMore}
          isFetchingMore={isFetchingMore}
          onEndReached={fetchMore}
          resetKey={debouncedQuery}
        />
      ) : (
        <Animated.ScrollView
          ref={scrollRef}
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <RecentSearches onSelect={setQuery} />
          <SearchDiscover />
        </Animated.ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  header: {
    backgroundColor: palette.bg,
    zIndex: 10,
  },
  titleBlock: {
    paddingHorizontal: spacing.screen,
    overflow: 'hidden',
  },
  border: {
    marginTop: spacing.row,
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.border,
  },
});
