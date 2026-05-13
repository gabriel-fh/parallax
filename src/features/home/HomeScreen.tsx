import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { palette } from '@/src/shared/theme';
import { ErrorState } from '@/src/shared/ui';
import { MediaKindToggle } from '@/src/features/media';
import { usePreferences } from '@/src/stores/preferences';
import {
  useTrendingAll,
  useMovieList,
  useTvList,
  useMovieGenres,
  useTvGenres,
  usePopularPeople,
  type TrendingWindow,
} from '@/src/data/queries';

import { HomeTopBar } from './components/HomeTopBar';
import { TrendingWindowToggle } from './components/TrendingWindowToggle';
import { HomeHeroSlot } from './components/HomeHeroSlot';
import { GenreChipsSection } from './components/GenreChipsSection';
import { HomeRailSection } from './components/HomeRailSection';
import { PopularPeopleSection } from './components/PopularPeopleSection';

export function HomeScreen() {
  const mediaKind = usePreferences((s) => s.mediaKind);
  const [trendingWindow, setTrendingWindow] = useState<TrendingWindow>('week');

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

  const trendingItems = useMemo(() => {
    const list = trending.data?.results ?? [];
    const filtered =
      mediaKind === 'all'
        ? list.filter((x) => x.media_type !== 'person')
        : list.filter((x) => x.media_type === mediaKind);
    return filtered.slice(0, 6);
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
      <HomeTopBar />

      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: 18 }}>
        <MediaKindToggle />
      </Animated.View>

      <TrendingWindowToggle value={trendingWindow} onChange={setTrendingWindow} />
      <HomeHeroSlot items={trendingItems} loading={trending.isLoading} />

      <GenreChipsSection genres={mediaKind === 'tv' ? tvGenres.data?.genres : movieGenres.data?.genres} />

      <HomeRailSection
        kind={mediaKind}
        title="Populares"
        movies={popMovies.data?.results}
        moviesLoading={popMovies.isLoading}
        shows={popTv.data?.results}
        showsLoading={popTv.isLoading}
      />

      <HomeRailSection
        kind={mediaKind}
        title="Melhor avaliados"
        ranked
        movies={topMovies.data?.results}
        moviesLoading={topMovies.isLoading}
        shows={topTv.data?.results}
        showsLoading={topTv.isLoading}
      />

      <HomeRailSection
        kind={mediaKind}
        title={mediaKind === 'tv' ? 'No ar' : 'Em cartaz'}
        movies={nowPlaying.data?.results}
        moviesLoading={nowPlaying.isLoading}
        shows={onAir.data?.results}
        showsLoading={onAir.isLoading}
      />

      <HomeRailSection
        kind={mediaKind}
        title={mediaKind === 'tv' ? 'Hoje na TV' : 'Em breve'}
        movies={upcoming.data?.results}
        moviesLoading={upcoming.isLoading}
        shows={airingToday.data?.results}
        showsLoading={airingToday.isLoading}
      />

      <PopularPeopleSection people={people.data?.results} loading={people.isLoading} />

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}
