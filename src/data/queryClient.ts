import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryKeys = {
  movies: {
    list: (category: string, page = 1) => ['movies', 'list', category, page] as const,
    detail: (id: number) => ['movies', 'detail', id] as const,
  },
  tv: {
    list: (category: string, page = 1) => ['tv', 'list', category, page] as const,
    detail: (id: number) => ['tv', 'detail', id] as const,
    season: (id: number, season: number) => ['tv', 'season', id, season] as const,
    episode: (id: number, season: number, episode: number) =>
      ['tv', 'episode', id, season, episode] as const,
  },
  person: {
    detail: (id: number) => ['person', 'detail', id] as const,
    popular: (page = 1) => ['person', 'popular', page] as const,
  },
  trending: {
    all: (window: string) => ['trending', 'all', window] as const,
    movies: (window: string) => ['trending', 'movies', window] as const,
    tv: (window: string) => ['trending', 'tv', window] as const,
  },
  search: {
    multi: (query: string, page = 1) => ['search', 'multi', query, page] as const,
    infinite: (query: string) => ['search', 'infinite', query] as const,
  },
  discover: {
    movie: (params: object) => ['discover', 'movie', params] as const,
    tv: (params: object) => ['discover', 'tv', params] as const,
    infinite: (kind: string, params: object) =>
      ['discover', 'infinite', kind, params] as const,
  },
  providers: {
    list: (kind: string, region: string) => ['providers', 'list', kind, region] as const,
    item: (kind: string, id: number) => ['providers', 'item', kind, id] as const,
  },
  genres: {
    movie: () => ['genres', 'movie'] as const,
    tv: () => ['genres', 'tv'] as const,
  },
  collection: {
    detail: (id: number) => ['collection', 'detail', id] as const,
  },
  // Supabase — biblioteca e perfil do usuário
  library: {
    all: (userId: string) => ['library', userId] as const,
  },
  profile: {
    me: (userId: string) => ['profile', 'me', userId] as const,
    usernameAvailable: (username: string) =>
      ['profile', 'username-available', username] as const,
    identities: () => ['auth', 'identities'] as const,
  },
  company: {
    detail: (id: number) => ['company', 'detail', id] as const,
    alternativeNames: (id: number) => ['company', 'alt-names', id] as const,
    images: (id: number) => ['company', 'images', id] as const,
    movies: (id: number, page = 1, sortBy = 'popularity.desc') =>
      ['company', 'movies', id, sortBy, page] as const,
    tv: (id: number, page = 1, sortBy = 'popularity.desc') =>
      ['company', 'tv', id, sortBy, page] as const,
    moviesInfinite: (id: number, sortBy = 'popularity.desc') =>
      ['company', 'movies', 'infinite', id, sortBy] as const,
    tvInfinite: (id: number, sortBy = 'popularity.desc') =>
      ['company', 'tv', 'infinite', id, sortBy] as const,
  },
};
