/**
 * Centralised, type-safe route builders for expo-router.
 *
 * Each builder returns a strongly-typed string that satisfies expo-router's
 * `Href` type (with `typedRoutes: true` in app.json).
 *
 * Use throughout the app instead of inline template literals:
 *
 *   ❌ router.push(`/movie/${id}` as any)
 *   ✅ router.push(routes.movie(id))
 */
import type { Href } from 'expo-router';

type GalleryKind = 'movie' | 'tv' | 'person';
type MediaKind = 'movie' | 'tv';

export const routes = {
  // Tabs
  home: '/(tabs)' as Href,
  explore: '/(tabs)/explore' as Href,
  library: '/(tabs)/library' as Href,
  profile: '/(tabs)/profile' as Href,

  // Descoberta com filtros avançados
  discover: '/discover' as Href,

  // Watchlist × serviços de streaming do usuário
  watchNow: '/watch-now' as Href,

  // Conta (login/cadastro) e conexões (métodos de login vinculados)
  auth: '/auth' as Href,
  connections: '/connections' as Href,

  // Perfil — capa, serviços, retrospectiva e configurações da conta
  profileBackdrop: '/profile-backdrop' as Href,
  services: '/services' as Href,
  wrapped: '/wrapped' as Href,
  editProfile: '/edit-profile' as Href,
  deleteAccount: '/delete-account' as Href,

  // Detail
  movie: (id: number | string): Href => `/movie/${id}` as Href,
  tv: (id: number | string): Href => `/tv/${id}` as Href,
  person: (id: number | string): Href => `/person/${id}` as Href,

  // Tv navigation
  season: (tvId: number | string, seasonNumber: number | string): Href =>
    `/season/${tvId}/${seasonNumber}` as Href,
  episode: (
    tvId: number | string,
    seasonNumber: number | string,
    episodeNumber: number | string,
  ): Href => `/episode/${tvId}/${seasonNumber}/${episodeNumber}` as Href,

  // Cast lists
  mediaCast: (kind: MediaKind, id: number | string): Href =>
    `/cast/${kind}/${id}` as Href,
  seasonCast: (tvId: number | string, seasonNumber: number | string): Href =>
    `/cast/season/${tvId}/${seasonNumber}` as Href,
  episodeCast: (
    tvId: number | string,
    seasonNumber: number | string,
    episodeNumber: number | string,
  ): Href => `/cast/episode/${tvId}/${seasonNumber}/${episodeNumber}` as Href,

  // Gallery
  gallery: (kind: GalleryKind, id: number | string): Href =>
    `/gallery/${kind}/${id}` as Href,

  // Collection
  collection: (id: number | string): Href => `/collection/${id}` as Href,

  // Company / production
  company: (id: number | string): Href => `/company/${id}` as Href,
  companyMovies: (id: number | string): Href => `/company/${id}/movies` as Href,
  companyTv: (id: number | string): Href => `/company/${id}/tv` as Href,

  // Person filmography
  personMovies: (id: number | string): Href => `/person/${id}/movies` as Href,
  personTv: (id: number | string): Href => `/person/${id}/tv` as Href,

  // Video player
  video: (mediaKind: MediaKind, mediaId: number | string, key: string): Href =>
    `/video/${mediaKind}/${mediaId}?key=${key}` as Href,
} as const;

export type AppRoutes = typeof routes;
