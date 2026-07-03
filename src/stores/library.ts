import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';
import type { MediaKind, MovieDetail, MovieSummary, TvDetail } from '@/src/data/api/types';

/**
 * Snapshot mínimo do título — o que o cache parcial do TMDB (`media` no
 * Supabase) guarda para renderizar cards nas listas sem novas requests.
 */
export interface MediaSnapshot {
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  /** release_date (filme) ou first_air_date (série). */
  date?: string;
  voteAverage?: number;
  genreIds?: number[];
  /** Filme: duração. Série: estimativa total (duração do ep × nº de eps). */
  runtimeMinutes?: number;
}

export function snapshotFromMovie(movie: MovieDetail): MediaSnapshot {
  return {
    title: movie.title,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    date: movie.release_date,
    voteAverage: movie.vote_average,
    genreIds: movie.genres.map((g) => g.id),
    runtimeMinutes: movie.runtime ?? undefined,
  };
}

export function snapshotFromTv(tv: TvDetail): MediaSnapshot {
  const perEpisode = tv.episode_run_time?.[0];
  return {
    title: tv.name,
    posterPath: tv.poster_path,
    backdropPath: tv.backdrop_path,
    date: tv.first_air_date,
    voteAverage: tv.vote_average,
    genreIds: tv.genres.map((g) => g.id),
    runtimeMinutes: perEpisode ? perEpisode * tv.number_of_episodes : undefined,
  };
}

export function snapshotFromMovieSummary(movie: MovieSummary): MediaSnapshot {
  return {
    title: movie.title,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    date: movie.release_date,
    voteAverage: movie.vote_average,
    genreIds: movie.genre_ids,
  };
}

export interface LibraryEntry {
  id: number;
  kind: MediaKind;
  favorite: boolean;
  watchlist: boolean;
  watched: boolean;
  /** Nota pessoal 1–10 (apenas para assistidos). */
  rating?: number;
  addedAt: number;
  watchedAt?: number;
  snapshot: MediaSnapshot;
}

interface LegacyLibraryState {
  entries: LibraryEntry[];
  clear: () => void;
}

/**
 * LEGADO — acervo salvo no AsyncStorage antes da migração para o Supabase.
 * Mantido apenas para oferecer o merge no primeiro login (stores/auth.ts);
 * a biblioteca agora vive no banco e é lida via `useLibraryEntries()`
 * (src/data/queries/library.ts). Não usar em telas novas.
 */
export const useLegacyLibrary = create<LegacyLibraryState>()(
  persist(
    (set) => ({
      entries: [],
      clear: () => set({ entries: [] }),
    }),
    {
      // Mesmo nome/versão do store antigo — lê o que já estava salvo.
      name: 'parallax:library',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
