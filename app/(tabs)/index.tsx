import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Text } from '@/src/components/primitives/Text';
import { HeroCarousel, HERO_H } from '@/src/components/media/HeroCarousel';
import { HorizontalRail } from '@/src/components/media/HorizontalRail';
import { SectionHeader } from '@/src/components/media/SectionHeader';
import { MediaKindToggle } from '@/src/components/media/MediaKindToggle';
import { LoaderRail } from '@/src/components/media/LoaderRail';
import { ErrorState } from '@/src/components/media/ErrorState';
import { Chip } from '@/src/components/media/Chip';
import { CastCard } from '@/src/components/media/CastCard';

import { useTrendingAll } from '@/src/hooks/queries/useTrending';
import { useMovieList } from '@/src/hooks/queries/useMovies';
import { useTvList } from '@/src/hooks/queries/useTv';
import { useMovieGenres, useTvGenres } from '@/src/hooks/queries/useGenres';
import { usePopularPeople } from '@/src/hooks/queries/usePerson';

import { usePreferences } from '@/src/stores/preferences';
import { palette } from '@/src/theme/tokens';
import type { MovieSummary, TvSummary } from '@/src/services/api/types';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 6) return 'Madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const mediaKind = usePreferences((s) => s.mediaKind);
  const [trendingWindow, setTrendingWindow] = useState<'day' | 'week'>('week');

  const trending = useTrendingAll(trendingWindow);

  const popMovies = useMovieList('popular');
  const topMovies = useMovieList('top_rated');
  const upcoming = useMovieList('upcoming');
  const nowPlaying = useMovieList('now_playing');

  const popTv = useTvList('popular');
  const topTv = useTvList('top_rated');
  const onAir = useTvList('on_the_air');
  const airingToday = useTvList('airing_today');

  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();
  const people = usePopularPeople();

  const filteredTrending = useMemo(() => {
    const list = trending.data?.results ?? [];
    if (mediaKind === 'all') {
      return list.filter((x) => x.media_type !== 'person').slice(0, 6);
    }
    return list.filter((x) => x.media_type === mediaKind).slice(0, 6);
  }, [trending.data, mediaKind]);

  if (trending.isError) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.bg, justifyContent: 'center' }}>
        <ErrorState />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Compact top bar */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.topBar, { paddingTop: insets.top + 12 }]}
      >
        <View>
          <Text variant="small">{greeting()}</Text>
          <Text variant="h1" style={{ marginTop: 2 }}>O que vamos ver?</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/explore' as any)}
          style={styles.iconBtn}
          hitSlop={10}
        >
          <Feather name="search" size={18} color={palette.text} />
        </Pressable>
      </Animated.View>

      {/* Toggle */}
      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: 18 }}>
        <MediaKindToggle />
      </Animated.View>

      {/* Window toggle */}
      <View style={styles.windowRow}>
        <Text variant="overline">Em alta</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['day', 'week'] as const).map((w) => (
            <Pill
              key={w}
              label={w === 'day' ? 'hoje' : 'semana'}
              active={trendingWindow === w}
              onPress={() => setTrendingWindow(w)}
            />
          ))}
        </View>
      </View>

      {/* Hero carousel */}
      <Animated.View entering={FadeInDown.delay(140).duration(450)} style={{ marginTop: 10 }}>
        {trending.isLoading ? (
          <View style={styles.heroLoading} />
        ) : (
          <HeroCarousel items={filteredTrending} />
        )}
      </Animated.View>

      {/* Genres */}
      <View style={{ marginTop: 36 }}>
        <SectionHeader title="Gêneros" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {(mediaKind === 'tv' ? tvGenres.data?.genres : movieGenres.data?.genres)
            ?.slice(0, 14)
            .map((g) => <Chip key={g.id} label={g.name} />)}
        </ScrollView>
      </View>

      {/* Rails */}
      <RailSection
        kind={mediaKind}
        title="Populares"
        movieData={popMovies.data?.results}
        movieLoading={popMovies.isLoading}
        tvData={popTv.data?.results}
        tvLoading={popTv.isLoading}
      />

      <RailSection
        kind={mediaKind}
        title="Melhor avaliados"
        ranked
        movieData={topMovies.data?.results}
        movieLoading={topMovies.isLoading}
        tvData={topTv.data?.results}
        tvLoading={topTv.isLoading}
      />

      <RailSection
        kind={mediaKind}
        title={mediaKind === 'tv' ? 'No ar' : 'Em cartaz'}
        movieData={nowPlaying.data?.results}
        movieLoading={nowPlaying.isLoading}
        tvData={onAir.data?.results}
        tvLoading={onAir.isLoading}
      />

      <RailSection
        kind={mediaKind}
        title={mediaKind === 'tv' ? 'Hoje na TV' : 'Em breve'}
        movieData={upcoming.data?.results}
        movieLoading={upcoming.isLoading}
        tvData={airingToday.data?.results}
        tvLoading={airingToday.isLoading}
      />

      {/* People */}
      <View style={{ marginTop: 40 }}>
        <SectionHeader title="Pessoas" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {people.isLoading ? (
            <LoaderRail count={6} width={120} />
          ) : (
            people.data?.results.slice(0, 16).map((p) => (
              <View
                key={`${p.name}-${p.id}-${p.known_for_department ?? ''}`}
                style={{ marginRight: 14 }}
              >
                <CastCard
                  id={p.id}
                  name={p.name}
                  role={p.known_for_department ?? ''}
                  profilePath={p.profile_path}
                  size={120}
                />
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

function Pill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        {
          borderColor: active ? palette.text : palette.border,
          backgroundColor: active ? palette.text : 'transparent',
        },
      ]}
    >
      <Text
        variant="caption"
        style={{
          color: active ? palette.bg : palette.textSecondary,
          fontSize: 12,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function RailSection({
  kind,
  title,
  ranked,
  movieData,
  movieLoading,
  tvData,
  tvLoading,
}: {
  kind: 'all' | 'movie' | 'tv';
  title: string;
  ranked?: boolean;
  movieData?: MovieSummary[];
  tvData?: TvSummary[];
  movieLoading?: boolean;
  tvLoading?: boolean;
}) {
  if (kind === 'movie') {
    return (
      <Animated.View entering={FadeInDown.duration(380)} style={{ marginTop: 36 }}>
        <SectionHeader title={title} />
        {movieLoading ? <LoaderRail /> : <HorizontalRail key={`${kind}-movie`} kind="movie" data={movieData ?? []} ranked={ranked} />}
      </Animated.View>
    );
  }
  if (kind === 'tv') {
    return (
      <Animated.View entering={FadeInDown.duration(380)} style={{ marginTop: 36 }}>
        <SectionHeader title={title} />
        {tvLoading ? <LoaderRail /> : <HorizontalRail key={`${kind}-tv`} kind="tv" data={tvData ?? []} ranked={ranked} />}
      </Animated.View>
    );
  }
  // ALL: paired
  return (
    <Animated.View entering={FadeInDown.duration(400)} style={{ marginTop: 36 }}>
      <View style={styles.pairedHeader}>
        <Text variant="h2">{title}</Text>
        <View style={styles.miniPills}>
          <View style={[styles.miniPill, { backgroundColor: palette.card }]}>
            <Text variant="caption" style={{ color: palette.textSecondary, fontSize: 11 }}>
              Filmes
            </Text>
          </View>
        </View>
      </View>
      {movieLoading ? <LoaderRail /> : <HorizontalRail key={`${kind}-movie`} kind="movie" data={movieData ?? []} ranked={ranked} />}
      <View style={{ marginTop: 24, paddingHorizontal: 20, marginBottom: 14 }}>
        <View style={styles.miniPills}>
          <View style={[styles.miniPill, { backgroundColor: palette.card }]}>
            <Text variant="caption" style={{ color: palette.textSecondary, fontSize: 11 }}>
              Séries
            </Text>
          </View>
        </View>
      </View>
      {tvLoading ? <LoaderRail /> : <HorizontalRail key={`${kind}-tv`} kind="tv" data={tvData ?? []} ranked={ranked} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  windowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 14,
  },
  heroLoading: {
    height: HERO_H,
    marginHorizontal: 20,
    backgroundColor: palette.card,
    borderRadius: 16,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  pairedHeader: {
    paddingHorizontal: 20,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniPills: { flexDirection: 'row', gap: 6 },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
  },
});
