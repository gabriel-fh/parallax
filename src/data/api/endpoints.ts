import { tmdbClient } from "./client";
import type {
    CollectionDetail,
    CompanyAlternativeNames,
    CompanyDetail,
    CompanyImages,
    Credits,
    EpisodeDetail,
    Genre,
    Images,
    ItemWatchProviders,
    MovieDetail,
    MovieSummary,
    PagedResponse,
    PersonDetail,
    PersonSummary,
    ProviderListResponse,
    SeasonDetail,
    TrendingItem,
    TvDetail,
    TvSummary,
    Videos,
} from "./types";

const movies = {
  list: (category: "popular" | "top_rated" | "now_playing" | "upcoming", page = 1) =>
    tmdbClient.get<PagedResponse<MovieSummary>>(`movie/${category}`, { params: { page } }),
  detail: (id: number) =>
    tmdbClient.get<MovieDetail>(`movie/${id}`, {
      params: {
        append_to_response:
          "credits,videos,images,similar,recommendations,external_ids,keywords,reviews,release_dates,watch/providers",
        include_image_language: "pt,en,null",
      },
    }),
  credits: (id: number) => tmdbClient.get<Credits>(`movie/${id}/credits`),
  videos: (id: number) => tmdbClient.get<Videos>(`movie/${id}/videos`),
  images: (id: number) =>
    tmdbClient.get<Images>(`movie/${id}/images`, {
      params: { include_image_language: "pt,en,null" },
    }),
  watchProviders: (id: number) =>
    tmdbClient.get<ItemWatchProviders>(`movie/${id}/watch/providers`),
};

const tv = {
  list: (category: "popular" | "top_rated" | "on_the_air" | "airing_today", page = 1) =>
    tmdbClient.get<PagedResponse<TvSummary>>(`tv/${category}`, { params: { page } }),
  detail: (id: number) =>
    tmdbClient.get<TvDetail>(`tv/${id}`, {
      params: {
        append_to_response:
          "credits,aggregate_credits,videos,images,similar,recommendations,external_ids,keywords,content_ratings,reviews,watch/providers",
        include_image_language: "pt,en,null",
      },
    }),
  season: (id: number, seasonNumber: number) =>
    tmdbClient.get<SeasonDetail>(`tv/${id}/season/${seasonNumber}`, {
      params: { append_to_response: "credits,images,videos" },
    }),
  episode: (id: number, seasonNumber: number, episodeNumber: number) =>
    tmdbClient.get<EpisodeDetail>(`tv/${id}/season/${seasonNumber}/episode/${episodeNumber}`, {
      params: { append_to_response: "credits,images,videos,external_ids" },
    }),
  watchProviders: (id: number) =>
    tmdbClient.get<ItemWatchProviders>(`tv/${id}/watch/providers`),
};

const person = {
  detail: (id: number) =>
    tmdbClient.get<PersonDetail>(`person/${id}`, {
      params: { append_to_response: "combined_credits,images,external_ids,tagged_images" },
    }),
  popular: (page = 1) => tmdbClient.get<PagedResponse<PersonSummary>>("person/popular", { params: { page } }),
};

const trending = {
  all: (window: "day" | "week" = "week") => tmdbClient.get<PagedResponse<TrendingItem>>(`trending/all/${window}`),
  movies: (window: "day" | "week" = "week") => tmdbClient.get<PagedResponse<MovieSummary>>(`trending/movie/${window}`),
  tv: (window: "day" | "week" = "week") => tmdbClient.get<PagedResponse<TvSummary>>(`trending/tv/${window}`),
};

const search = {
  multi: (query: string, page = 1) =>
    tmdbClient.get<PagedResponse<TrendingItem>>("search/multi", {
      params: { query, page, include_adult: false },
    }),
  movie: (query: string, page = 1) =>
    tmdbClient.get<PagedResponse<MovieSummary>>("search/movie", {
      params: { query, page, include_adult: false },
    }),
  tv: (query: string, page = 1) =>
    tmdbClient.get<PagedResponse<TvSummary>>("search/tv", {
      params: { query, page, include_adult: false },
    }),
  person: (query: string, page = 1) =>
    tmdbClient.get<PagedResponse<PersonSummary>>("search/person", {
      params: { query, page, include_adult: false },
    }),
};

type DiscoverParams = Record<string, string | number | boolean | undefined>;

const discover = {
  movie: (params: DiscoverParams = {}) =>
    tmdbClient.get<PagedResponse<MovieSummary>>("discover/movie", {
      params: { include_adult: false, ...params },
    }),
  tv: (params: DiscoverParams = {}) =>
    tmdbClient.get<PagedResponse<TvSummary>>("discover/tv", {
      params: { include_adult: false, ...params },
    }),
};

/** Lista de serviços de streaming disponíveis por região (Netflix, Prime, …). */
const providers = {
  movie: (region: string) =>
    tmdbClient.get<ProviderListResponse>("watch/providers/movie", {
      params: { watch_region: region },
    }),
  tv: (region: string) =>
    tmdbClient.get<ProviderListResponse>("watch/providers/tv", {
      params: { watch_region: region },
    }),
};

const genres = {
  movie: () => tmdbClient.get<{ genres: Genre[] }>("genre/movie/list"),
  tv: () => tmdbClient.get<{ genres: Genre[] }>("genre/tv/list"),
};

const collections = {
  detail: (id: number) =>
    tmdbClient.get<CollectionDetail>(`collection/${id}`, {
      params: { include_image_language: "pt,en,null" },
    }),
};

const companies = {
  detail: (id: number) => tmdbClient.get<CompanyDetail>(`company/${id}`),
  alternativeNames: (id: number) => tmdbClient.get<CompanyAlternativeNames>(`company/${id}/alternative_names`),
  images: (id: number) => tmdbClient.get<CompanyImages>(`company/${id}/images`),
  movies: (id: number, page = 1, sortBy: string = "popularity.desc") =>
    tmdbClient.get<PagedResponse<MovieSummary>>("discover/movie", {
      params: {
        with_companies: id,
        sort_by: sortBy,
        include_adult: false,
        page,
      },
    }),
  tv: (id: number, page = 1, sortBy: string = "popularity.desc") =>
    tmdbClient.get<PagedResponse<TvSummary>>("discover/tv", {
      params: {
        with_companies: id,
        sort_by: sortBy,
        include_adult: false,
        page,
      },
    }),
};

export const tmdb = {
  movies,
  tv,
  person,
  trending,
  search,
  discover,
  providers,
  genres,
  collections,
  companies,
};

export type TmdbApi = typeof tmdb;
