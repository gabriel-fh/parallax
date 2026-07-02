import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';
import type { MediaKind, MovieDetail, MovieSummary, TvDetail } from '@/src/data/api/types';

/**
 * Snapshot mínimo do título guardado junto da entrada — permite renderizar a
 * Biblioteca instantaneamente (e offline) sem refazer N requests de detalhe.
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

interface LibraryState {
  entries: LibraryEntry[];
  toggleFavorite: (id: number, kind: MediaKind, snapshot: MediaSnapshot) => void;
  toggleWatchlist: (id: number, kind: MediaKind, snapshot: MediaSnapshot) => void;
  toggleWatched: (id: number, kind: MediaKind, snapshot: MediaSnapshot) => void;
  setRating: (id: number, kind: MediaKind, rating: number | undefined) => void;
  getEntry: (id: number, kind: MediaKind) => LibraryEntry | undefined;
  /** Substitui todo o estado — usado pela sincronização com o backend. */
  replaceAll: (entries: LibraryEntry[]) => void;
}

const keyOf = (id: number, kind: MediaKind) => `${kind}-${id}`;

function mutate(
  entries: LibraryEntry[],
  id: number,
  kind: MediaKind,
  snapshot: MediaSnapshot,
  change: (entry: LibraryEntry) => LibraryEntry,
): LibraryEntry[] {
  const existing = entries.find((e) => keyOf(e.id, e.kind) === keyOf(id, kind));
  const base: LibraryEntry = existing ?? {
    id,
    kind,
    favorite: false,
    watchlist: false,
    watched: false,
    addedAt: Date.now(),
    snapshot,
  };
  // Atualiza o snapshot a cada interação para manter poster/nota frescos
  const next = change({ ...base, snapshot });
  const rest = entries.filter((e) => keyOf(e.id, e.kind) !== keyOf(id, kind));
  // Entrada sem nenhuma marcação é descartada
  if (!next.favorite && !next.watchlist && !next.watched) return rest;
  return [...rest, next];
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      entries: [],

      toggleFavorite: (id, kind, snapshot) =>
        set({
          entries: mutate(get().entries, id, kind, snapshot, (e) => ({
            ...e,
            favorite: !e.favorite,
          })),
        }),

      toggleWatchlist: (id, kind, snapshot) =>
        set({
          entries: mutate(get().entries, id, kind, snapshot, (e) => ({
            ...e,
            watchlist: !e.watchlist,
          })),
        }),

      toggleWatched: (id, kind, snapshot) =>
        set({
          entries: mutate(get().entries, id, kind, snapshot, (e) => {
            const watched = !e.watched;
            return {
              ...e,
              watched,
              // Marcar como assistido tira de "quero ver"; desmarcar limpa a nota
              watchlist: watched ? false : e.watchlist,
              watchedAt: watched ? Date.now() : undefined,
              rating: watched ? e.rating : undefined,
            };
          }),
        }),

      setRating: (id, kind, rating) =>
        set({
          entries: get().entries.map((e) =>
            keyOf(e.id, e.kind) === keyOf(id, kind) ? { ...e, rating } : e,
          ),
        }),

      getEntry: (id, kind) =>
        get().entries.find((e) => keyOf(e.id, e.kind) === keyOf(id, kind)),

      replaceAll: (entries) => set({ entries }),
    }),
    {
      name: 'parallax:library',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
