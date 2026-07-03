import { useMemo, useState } from 'react';
import {
  useMovieGenres,
  useMovieList,
  usePopularPeople,
  useTmdbCacheSync,
  useTrendingAll,
  useTvGenres,
  useTvList,
  type TrendingWindow,
} from '@/src/data/queries';
import {
  movieSummaryToUpsertInput,
  trendingItemsToUpsertInputs,
  tvSummaryToUpsertInput,
} from '@/src/data/services';
import type { UpsertMediaInput } from '@/src/data/supabase/types';
import { usePreferences, type MediaKindFilter } from '@/src/stores/preferences';
import { useHistory, type HistoryEntry } from '@/src/stores/history';
import type { Genre, MovieSummary, PersonSummary, TrendingItem, TvSummary } from '@/src/data/api/types';

const HERO_LIMIT = 6;

export interface HomeRail {
  title: string;
  ranked?: boolean;
  movies?: MovieSummary[];
  shows?: TvSummary[];
  moviesLoading: boolean;
  showsLoading: boolean;
}

export interface HomeViewModel {
  mediaKind: MediaKindFilter;
  trendingWindow: TrendingWindow;
  setTrendingWindow: (w: TrendingWindow) => void;
  trending: {
    items: TrendingItem[];
    loading: boolean;
    error: boolean;
  };
  genres?: Genre[];
  people: {
    items: PersonSummary[];
    loading: boolean;
  };
  rails: HomeRail[];
  recentlyViewed: HistoryEntry[];
}

export function useHomeData(): HomeViewModel {
  const mediaKind = usePreferences((s) => s.mediaKind);
  const recentlyViewed = useHistory((s) => s.entries);
  const [trendingWindow, setTrendingWindow] = useState<TrendingWindow>('week');

  const trending = useTrendingAll(trendingWindow);

  const popMovies = useMovieList('popular');
  const topMovies = useMovieList('top_rated');
  const nowPlaying = useMovieList('now_playing');
  const upcoming = useMovieList('upcoming');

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
    return filtered.slice(0, HERO_LIMIT);
  }, [trending.data, mediaKind]);

  const rails: HomeRail[] = useMemo(
    () => [
      {
        title: 'Populares',
        movies: popMovies.data?.results,
        moviesLoading: popMovies.isLoading,
        shows: popTv.data?.results,
        showsLoading: popTv.isLoading,
      },
      {
        title: 'Melhor avaliados',
        ranked: true,
        movies: topMovies.data?.results,
        moviesLoading: topMovies.isLoading,
        shows: topTv.data?.results,
        showsLoading: topTv.isLoading,
      },
      {
        title: mediaKind === 'tv' ? 'No ar' : 'Em cartaz',
        movies: nowPlaying.data?.results,
        moviesLoading: nowPlaying.isLoading,
        shows: onAir.data?.results,
        showsLoading: onAir.isLoading,
      },
      {
        title: mediaKind === 'tv' ? 'Hoje na TV' : 'Em breve',
        movies: upcoming.data?.results,
        moviesLoading: upcoming.isLoading,
        shows: airingToday.data?.results,
        showsLoading: airingToday.isLoading,
      },
    ],
    [
      mediaKind,
      popMovies.data,
      popMovies.isLoading,
      topMovies.data,
      topMovies.isLoading,
      nowPlaying.data,
      nowPlaying.isLoading,
      upcoming.data,
      upcoming.isLoading,
      popTv.data,
      popTv.isLoading,
      topTv.data,
      topTv.isLoading,
      onAir.data,
      onAir.isLoading,
      airingToday.data,
      airingToday.isLoading,
    ],
  );

  // Regra do UPSERT: tudo que a Home exibe é replicado (em background) no
  // cache `media` do Supabase — as listas leem do banco já com poster atual.
  const cacheItems = useMemo<UpsertMediaInput[]>(() => {
    const acc = trendingItemsToUpsertInputs(trendingItems);
    for (const rail of rails) {
      for (const movie of rail.movies ?? []) acc.push(movieSummaryToUpsertInput(movie));
      for (const show of rail.shows ?? []) acc.push(tvSummaryToUpsertInput(show));
    }
    return acc;
  }, [trendingItems, rails]);
  useTmdbCacheSync(cacheItems);

  return {
    mediaKind,
    trendingWindow,
    setTrendingWindow,
    trending: {
      items: trendingItems,
      loading: trending.isLoading,
      error: trending.isError,
    },
    genres: mediaKind === 'tv' ? tvGenres.data?.genres : movieGenres.data?.genres,
    people: {
      items: people.data?.results ?? [],
      loading: people.isLoading,
    },
    rails,
    recentlyViewed,
  };
}
