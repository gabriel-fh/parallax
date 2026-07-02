export type MediaKind = 'movie' | 'tv';

export interface PagedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface CompanyDetail {
  id: number;
  name: string;
  description: string;
  headquarters: string;
  homepage: string;
  logo_path: string | null;
  origin_country: string;
  parent_company: ProductionCompany | null;
}

export interface CompanyAlternativeName {
  name: string;
  type: string;
}

export interface CompanyAlternativeNames {
  id: number;
  results: CompanyAlternativeName[];
}

export interface CompanyLogo {
  aspect_ratio: number;
  file_path: string;
  file_type: string;
  height: number;
  width: number;
  id: string;
  vote_average: number;
  vote_count: number;
}

export interface CompanyImages {
  id: number;
  logos: CompanyLogo[];
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  iso_639_1: string;
  english_name: string;
  name: string;
}

export interface Network {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface MovieSummary {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  original_language: string;
  adult: boolean;
  video: boolean;
  media_type?: 'movie';
}

export interface TvSummary {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  origin_country: string[];
  original_language: string;
  media_type?: 'tv';
}

export type MediaSummary = MovieSummary | TvSummary;

export interface PersonSummary {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  popularity: number;
  gender: number;
  adult: boolean;
  known_for?: MediaSummary[];
  media_type?: 'person';
}

export type TrendingItem = Omit<
  Partial<MovieSummary> & Partial<TvSummary> & Partial<PersonSummary>,
  'media_type'
> & {
  id: number;
  media_type: 'movie' | 'tv' | 'person';
};

export interface CrewMember {
  id: number;
  credit_id: string;
  name: string;
  original_name: string;
  job: string;
  department: string;
  profile_path: string | null;
  popularity: number;
}

export interface CastMember {
  id: number;
  credit_id: string;
  name: string;
  original_name: string;
  character: string;
  order: number;
  profile_path: string | null;
  popularity: number;
}

export interface Credits {
  cast: CastMember[];
  crew: CrewMember[];
}

export interface Video {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  key: string;
  name: string;
  site: 'YouTube' | 'Vimeo' | string;
  size: number;
  type:
    | 'Trailer'
    | 'Teaser'
    | 'Clip'
    | 'Featurette'
    | 'Behind the Scenes'
    | 'Bloopers'
    | string;
  official: boolean;
  published_at: string;
}

export interface Videos {
  results: Video[];
}

export interface ImageItem {
  aspect_ratio: number;
  height: number;
  width: number;
  file_path: string;
  iso_639_1: string | null;
  vote_average: number;
  vote_count: number;
}

export interface Images {
  backdrops: ImageItem[];
  logos: ImageItem[];
  posters: ImageItem[];
}

export interface ExternalIds {
  imdb_id: string | null;
  facebook_id: string | null;
  instagram_id: string | null;
  twitter_id: string | null;
  wikidata_id?: string | null;
  freebase_id?: string | null;
  freebase_mid?: string | null;
  tvdb_id?: number | null;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface ReviewAuthor {
  name: string;
  username: string;
  avatar_path: string | null;
  rating: number | null;
}

export interface Review {
  id: string;
  author: string;
  author_details: ReviewAuthor;
  content: string;
  created_at: string;
  updated_at: string;
  url: string;
}

export interface ProviderItem {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority: number;
}

export interface WatchProviders {
  results: Record<
    string,
    {
      link: string;
      flatrate?: ProviderItem[];
      rent?: ProviderItem[];
      buy?: ProviderItem[];
      free?: ProviderItem[];
    }
  >;
}

export interface ReleaseDatesResult {
  iso_3166_1: string;
  release_dates: {
    certification: string;
    release_date: string;
    type: number;
  }[];
}

/** Resposta de `watch/providers/movie|tv` — serviços disponíveis numa região. */
export interface ProviderListResponse {
  results: ProviderItem[];
}

/** Resposta de `movie|tv/{id}/watch/providers`. */
export interface ItemWatchProviders extends WatchProviders {
  id: number;
}

export interface BelongsToCollection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface CollectionDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: MovieSummary[];
}

export interface MovieDetail {
  id: number;
  imdb_id: string | null;
  title: string;
  original_title: string;
  tagline: string;
  overview: string;
  status: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  budget: number;
  revenue: number;
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language: string;
  homepage: string | null;
  genres: Genre[];
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  belongs_to_collection: BelongsToCollection | null;
  credits?: Credits;
  videos?: Videos;
  images?: Images;
  similar?: PagedResponse<MovieSummary>;
  recommendations?: PagedResponse<MovieSummary>;
  external_ids?: ExternalIds;
  keywords?: { keywords: Keyword[] };
  reviews?: PagedResponse<Review>;
  release_dates?: { results: ReleaseDatesResult[] };
  'watch/providers'?: WatchProviders;
}

export interface SeasonSummary {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  episode_count: number;
  season_number: number;
  vote_average?: number;
}

export interface Creator {
  id: number;
  credit_id: string;
  name: string;
  gender: number;
  profile_path: string | null;
}

export interface EpisodeSummary {
  id: number;
  air_date: string | null;
  episode_number: number;
  name: string;
  overview: string;
  production_code: string;
  runtime: number | null;
  season_number: number;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
  show_id?: number;
}

export interface TvDetail {
  id: number;
  name: string;
  original_name: string;
  tagline: string;
  overview: string;
  status: string;
  type: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string;
  in_production: boolean;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language: string;
  homepage: string | null;
  languages: string[];
  origin_country: string[];
  genres: Genre[];
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  networks: Network[];
  seasons: SeasonSummary[];
  created_by: Creator[];
  next_episode_to_air: EpisodeSummary | null;
  last_episode_to_air: EpisodeSummary | null;
  credits?: Credits;
  aggregate_credits?: Credits;
  videos?: Videos;
  images?: Images;
  similar?: PagedResponse<TvSummary>;
  recommendations?: PagedResponse<TvSummary>;
  external_ids?: ExternalIds;
  keywords?: { results: Keyword[] };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
  reviews?: PagedResponse<Review>;
  'watch/providers'?: WatchProviders;
}

export interface SeasonDetail {
  _id: string;
  id: number;
  name: string;
  overview: string;
  air_date: string | null;
  season_number: number;
  poster_path: string | null;
  episodes: EpisodeSummary[];
  credits?: Credits;
  images?: { posters: ImageItem[] };
  videos?: Videos;
}

export interface EpisodeDetail extends EpisodeSummary {
  crew?: CrewMember[];
  guest_stars?: CastMember[];
  images?: { stills: ImageItem[] };
  videos?: Videos;
  external_ids?: ExternalIds;
}

export interface PersonDetail {
  id: number;
  name: string;
  also_known_as: string[];
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  gender: number;
  known_for_department: string;
  profile_path: string | null;
  popularity: number;
  homepage: string | null;
  imdb_id: string | null;
  combined_credits?: {
    cast: (TrendingItem & { character?: string; episode_count?: number })[];
    crew: (TrendingItem & { job?: string; department?: string })[];
  };
  images?: { profiles: ImageItem[] };
  external_ids?: ExternalIds;
  tagged_images?: PagedResponse<ImageItem & { media: MediaSummary }>;
}
