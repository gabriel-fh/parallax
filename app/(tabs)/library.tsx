import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useQueries } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';

import { Text } from '@/src/components/primitives/Text';
import { PosterCard } from '@/src/components/media/PosterCard';
import { usePreferences } from '@/src/stores/preferences';
import { palette } from '@/src/theme/tokens';
import { tmdb } from '@/src/services/api/endpoints';
import { queryKeys } from '@/src/services/queryClient';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const bookmarks = usePreferences((s) => s.bookmarks);

  const queries = useQueries({
    queries: bookmarks.map((b) => ({
      queryKey:
        b.kind === 'movie'
          ? queryKeys.movies.detail(b.id)
          : queryKeys.tv.detail(b.id),
      queryFn: () =>
        b.kind === 'movie' ? tmdb.movies.detail(b.id) : tmdb.tv.detail(b.id),
    })),
  });

  const items = queries
    .map((q, i) => ({ data: q.data, bookmark: bookmarks[i] }))
    .filter((x) => !!x.data);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
    >
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <Text variant="h1">Salvos</Text>
        <Text variant="small" style={{ marginTop: 4 }}>
          Sua coleção pessoal
        </Text>
      </Animated.View>

      <View style={[styles.statsBar, { marginTop: 22 }]}>
        <View style={styles.stat}>
          <Text variant="small">Total</Text>
          <Text style={styles.statValue}>{bookmarks.length}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text variant="small">Filmes</Text>
          <Text style={styles.statValue}>
            {bookmarks.filter((b) => b.kind === 'movie').length}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text variant="small">Séries</Text>
          <Text style={styles.statValue}>
            {bookmarks.filter((b) => b.kind === 'tv').length}
          </Text>
        </View>
      </View>

      {bookmarks.length === 0 ? (
        <Animated.View entering={FadeInDown.delay(80)} style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Feather name="bookmark" size={20} color={palette.textSecondary} />
          </View>
          <Text variant="h3" style={{ marginTop: 16 }}>
            Sua coleção está vazia
          </Text>
          <Text variant="bodyMuted" style={{ textAlign: 'center', marginTop: 6, maxWidth: 280 }}>
            Toque no ícone de marcador na ficha de qualquer título para começar.
          </Text>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown.delay(80)} style={styles.grid}>
          {items.map(({ data, bookmark }) => {
            if (!data) return null;
            const isMovie = bookmark.kind === 'movie';
            return (
              <PosterCard
                key={`${bookmark.kind}-${bookmark.id}`}
                id={bookmark.id}
                kind={bookmark.kind}
                title={isMovie ? (data as any).title : (data as any).name}
                posterPath={data.poster_path}
                year={isMovie ? (data as any).release_date : (data as any).first_air_date}
                rating={data.vote_average}
                width={150}
              />
            );
          })}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20 },
  statsBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  stat: { flex: 1 },
  statValue: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 24,
    color: palette.text,
    marginTop: 4,
  },
  statDivider: { width: 1, backgroundColor: palette.border, marginHorizontal: 8 },
  empty: {
    paddingTop: 80,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  grid: {
    paddingHorizontal: 20,
    paddingTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
