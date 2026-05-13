import { tmdbClient } from './client';
import type {
  Credits,
  EpisodeDetail,
  Genre,
  Images,
  MovieDetail,
  MovieSummary,
  PagedResponse,
  PersonDetail,
  PersonSummary,
  SeasonDetail,
  TrendingItem,
  TvDetail,
  TvSummary,
  Videos,
} from './types';

const movies = {
  list: async (
    category: 'popular' | 'top_rated' | 'now_playing' | 'upcoming',
    page = 1,
  ): Promise<PagedResponse<MovieSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<MovieSummary>>(
      `movie/${category}`,
      { params: { page } },
    );
    return data;
  },
  detail: async (id: number): Promise<MovieDetail> => {
    const { data } = await tmdbClient.get<MovieDetail>(`movie/${id}`, {
      params: {
        append_to_response:
          'credits,videos,images,similar,recommendations,external_ids,keywords,reviews,watch/providers',
        include_image_language: 'pt,en,null',
      },
    });
    return data;
  },
  credits: async (id: number): Promise<Credits> => {
    const { data } = await tmdbClient.get<Credits>(`movie/${id}/credits`);
    return data;
  },
  videos: async (id: number): Promise<Videos> => {
    const { data } = await tmdbClient.get<Videos>(`movie/${id}/videos`);
    return data;
  },
  images: async (id: number): Promise<Images> => {
    const { data } = await tmdbClient.get<Images>(`movie/${id}/images`, {
      params: { include_image_language: 'pt,en,null' },
    });
    return data;
  },
};

const tv = {
  list: async (
    category: 'popular' | 'top_rated' | 'on_the_air' | 'airing_today',
    page = 1,
  ): Promise<PagedResponse<TvSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<TvSummary>>(
      `tv/${category}`,
      { params: { page } },
    );
    return data;
  },
  detail: async (id: number): Promise<TvDetail> => {
    const { data } = await tmdbClient.get<TvDetail>(`tv/${id}`, {
      params: {
        append_to_response:
          'credits,aggregate_credits,videos,images,similar,recommendations,external_ids,keywords,content_ratings,reviews,watch/providers',
        include_image_language: 'pt,en,null',
      },
    });
    return data;
  },
  season: async (id: number, seasonNumber: number): Promise<SeasonDetail> => {
    const { data } = await tmdbClient.get<SeasonDetail>(
      `tv/${id}/season/${seasonNumber}`,
      { params: { append_to_response: 'credits,images,videos' } },
    );
    return data;
  },
  episode: async (
    id: number,
    seasonNumber: number,
    episodeNumber: number,
  ): Promise<EpisodeDetail> => {
    const { data } = await tmdbClient.get<EpisodeDetail>(
      `tv/${id}/season/${seasonNumber}/episode/${episodeNumber}`,
      { params: { append_to_response: 'credits,images,videos,external_ids' } },
    );
    return data;
  },
};

const person = {
  detail: async (id: number): Promise<PersonDetail> => {
    const { data } = await tmdbClient.get<PersonDetail>(`person/${id}`, {
      params: { append_to_response: 'combined_credits,images,external_ids,tagged_images' },
    });
    return data;
  },
  popular: async (page = 1): Promise<PagedResponse<PersonSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<PersonSummary>>(
      'person/popular',
      { params: { page } },
    );
    return data;
  },
};

const trending = {
  all: async (
    window: 'day' | 'week' = 'week',
  ): Promise<PagedResponse<TrendingItem>> => {
    const { data } = await tmdbClient.get<PagedResponse<TrendingItem>>(
      `trending/all/${window}`,
    );
    return data;
  },
  movies: async (
    window: 'day' | 'week' = 'week',
  ): Promise<PagedResponse<MovieSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<MovieSummary>>(
      `trending/movie/${window}`,
    );
    return data;
  },
  tv: async (window: 'day' | 'week' = 'week'): Promise<PagedResponse<TvSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<TvSummary>>(
      `trending/tv/${window}`,
    );
    return data;
  },
};

const search = {
  multi: async (
    query: string,
    page = 1,
  ): Promise<PagedResponse<TrendingItem>> => {
    const { data } = await tmdbClient.get<PagedResponse<TrendingItem>>(
      'search/multi',
      { params: { query, page, include_adult: false } },
    );
    return data;
  },
  movie: async (query: string, page = 1): Promise<PagedResponse<MovieSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<MovieSummary>>(
      'search/movie',
      { params: { query, page, include_adult: false } },
    );
    return data;
  },
  tv: async (query: string, page = 1): Promise<PagedResponse<TvSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<TvSummary>>(
      'search/tv',
      { params: { query, page, include_adult: false } },
    );
    return data;
  },
  person: async (query: string, page = 1): Promise<PagedResponse<PersonSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<PersonSummary>>(
      'search/person',
      { params: { query, page, include_adult: false } },
    );
    return data;
  },
};

const discover = {
  movie: async (
    params: Record<string, string | number | boolean | undefined> = {},
  ): Promise<PagedResponse<MovieSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<MovieSummary>>(
      'discover/movie',
      { params: { include_adult: false, ...params } },
    );
    return data;
  },
  tv: async (
    params: Record<string, string | number | boolean | undefined> = {},
  ): Promise<PagedResponse<TvSummary>> => {
    const { data } = await tmdbClient.get<PagedResponse<TvSummary>>(
      'discover/tv',
      { params: { include_adult: false, ...params } },
    );
    return data;
  },
};

const genres = {
  movie: async (): Promise<{ genres: Genre[] }> => {
    const { data } = await tmdbClient.get<{ genres: Genre[] }>('genre/movie/list');
    return data;
  },
  tv: async (): Promise<{ genres: Genre[] }> => {
    const { data } = await tmdbClient.get<{ genres: Genre[] }>('genre/tv/list');
    return data;
  },
};

export const tmdb = {
  movies,
  tv,
  person,
  trending,
  search,
  discover,
  genres,
};

export type TmdbApi = typeof tmdb;
