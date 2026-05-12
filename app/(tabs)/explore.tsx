import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Image } from 'expo-image';

import { Text } from '@/src/components/primitives/Text';
import { SectionHeader } from '@/src/components/media/SectionHeader';
import { HorizontalRail } from '@/src/components/media/HorizontalRail';
import { Chip } from '@/src/components/media/Chip';
import { LoaderRail } from '@/src/components/media/LoaderRail';
import { ErrorState } from '@/src/components/media/ErrorState';

import { useSearchMulti } from '@/src/hooks/queries/useSearch';
import { useTrendingMovies, useTrendingTv } from '@/src/hooks/queries/useTrending';
import { useMovieGenres, useTvGenres } from '@/src/hooks/queries/useGenres';
import { palette } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatRating, formatYear } from '@/src/utils/formatters';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const results = useSearchMulti(debounced);
  const trendingMovies = useTrendingMovies('day');
  const trendingTv = useTrendingTv('day');
  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();

  const isSearching = debounced.trim().length >= 2;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <Text variant="h1">Buscar</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(80).duration(400)}
        style={styles.searchWrap}
      >
        <View style={styles.search}>
          <Feather name="search" size={16} color={palette.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filmes, séries, atores…"
            placeholderTextColor={palette.textMuted}
            style={styles.input}
            autoCorrect={false}
            autoCapitalize="none"
            cursorColor={palette.text}
            selectionColor={palette.text}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Feather name="x" size={16} color={palette.textSecondary} />
            </Pressable>
          )}
        </View>
      </Animated.View>

      {isSearching ? (
        <SearchResults
          loading={results.isLoading}
          error={results.isError}
          data={results.data?.results ?? []}
        />
      ) : (
        <>
          <View style={{ marginTop: 32 }}>
            <SectionHeader title="Gêneros · Filmes" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              {movieGenres.data?.genres?.map((g) => (
                <Chip key={`m-${g.id}`} label={g.name} variant="outline" />
              ))}
            </ScrollView>
          </View>

          <View style={{ marginTop: 28 }}>
            <SectionHeader title="Gêneros · Séries" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              {tvGenres.data?.genres?.map((g) => (
                <Chip key={`t-${g.id}`} label={g.name} variant="outline" />
              ))}
            </ScrollView>
          </View>

          <View style={{ marginTop: 36 }}>
            <SectionHeader title="Filmes em alta hoje" />
            {trendingMovies.isLoading ? (
              <LoaderRail />
            ) : (
              <HorizontalRail
                kind="movie"
                data={trendingMovies.data?.results.slice(0, 12) ?? []}
              />
            )}
          </View>

          <View style={{ marginTop: 32 }}>
            <SectionHeader title="Séries em alta hoje" />
            {trendingTv.isLoading ? (
              <LoaderRail />
            ) : (
              <HorizontalRail
                kind="tv"
                data={trendingTv.data?.results.slice(0, 12) ?? []}
              />
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function SearchResults({
  loading,
  error,
  data,
}: {
  loading: boolean;
  error: boolean;
  data: any[];
}) {
  if (error) return <ErrorState />;
  if (loading) {
    return (
      <View style={{ marginTop: 28 }}>
        <LoaderRail count={6} width={110} />
      </View>
    );
  }
  if (data.length === 0)
    return (
      <View style={{ alignItems: 'center', marginTop: 80, paddingHorizontal: 32 }}>
        <Feather name="search" size={22} color={palette.textMuted} />
        <Text variant="title" style={{ marginTop: 14 }}>Nenhum resultado</Text>
        <Text variant="bodyMuted" style={{ marginTop: 6, textAlign: 'center' }}>
          Tente outra busca ou explore por gênero.
        </Text>
      </View>
    );

  return (
    <View style={{ marginTop: 22, paddingHorizontal: 20 }}>
      <Text variant="small" style={{ marginBottom: 12 }}>
        {data.length} resultado{data.length === 1 ? '' : 's'}
      </Text>
      <View style={{ gap: 8 }}>
        {data.map((item) => {
          const kind = item.media_type;
          if (kind === 'person') {
            return (
              <Pressable
                key={`p-${item.id}`}
                onPress={() => router.push(`/person/${item.id}` as any)}
                style={styles.resultRow}
              >
                <View style={styles.thumbCircle}>
                  {item.profile_path ? (
                    <Image
                      source={{ uri: buildImageUrl(item.profile_path, 'w185') ?? undefined }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                    />
                  ) : (
                    <Feather name="user" size={18} color={palette.textMuted} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="small">Pessoa</Text>
                  <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
                    {item.name}
                  </Text>
                  <Text variant="small" style={{ marginTop: 2 }}>
                    {item.known_for_department}
                  </Text>
                </View>
                <Feather name="arrow-up-right" size={16} color={palette.textSecondary} />
              </Pressable>
            );
          }
          const mk = kind === 'tv' ? 'tv' : 'movie';
          return (
            <Pressable
              key={`${mk}-${item.id}`}
              onPress={() => router.push(`/${mk}/${item.id}` as any)}
              style={styles.resultRow}
            >
              <View style={styles.thumb}>
                {item.poster_path ? (
                  <Image
                    source={{ uri: buildImageUrl(item.poster_path, 'w300') ?? undefined }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                ) : (
                  <Feather name="film" size={18} color={palette.textMuted} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="small">{mk === 'tv' ? 'Série' : 'Filme'}</Text>
                <Text variant="h3" numberOfLines={2} style={{ marginTop: 2 }}>
                  {item.title || item.name}
                </Text>
                <View style={styles.metaRow}>
                  <Text variant="monoSmall">
                    {formatYear(item.release_date || item.first_air_date)}
                  </Text>
                  {item.vote_average > 0 && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <AntDesign name="star" size={11} color={palette.star} />
                      <Text variant="mono" style={{ color: palette.star, fontSize: 11 }}>
                        {formatRating(item.vote_average)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <Feather name="arrow-up-right" size={16} color={palette.textSecondary} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20 },
  searchWrap: { paddingHorizontal: 20, marginTop: 18 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 46,
    backgroundColor: palette.card,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
  },
  input: {
    flex: 1,
    color: palette.text,
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 15,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  thumb: {
    width: 48,
    height: 70,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
});
