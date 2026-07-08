import { useCallback, useMemo, useState } from 'react';
import { useLibraryEntries, useMovieGenres, useTvGenres } from '@/src/data/queries';
import type { MediaSnapshot } from '@/src/stores/library';
import { useHistory } from '@/src/stores/history';
import type { MediaKind } from '@/src/data/api/types';

export type LibrarySegment = 'watchlist' | 'watched' | 'favorites' | 'history';
export type LibraryKindFilter = 'all' | MediaKind;

/** Item unificado — entradas da biblioteca e do histórico na mesma forma. */
export interface LibraryListItem {
  id: number;
  kind: MediaKind;
  snapshot: MediaSnapshot;
  /** Nota pessoal (só para assistidos). */
  rating?: number;
  /** Momento relevante do segmento (adição, exibição ou visualização). */
  timestamp: number;
}

export interface LibraryGenreOption {
  id: number;
  name: string;
}

export interface LibraryViewModel {
  /** Sem sessão a Biblioteca vira um call-to-action de criar conta. */
  isSignedIn: boolean;
  /** Primeira carga da biblioteca remota. */
  isLoading: boolean;
  segment: LibrarySegment;
  setSegment: (segment: LibrarySegment) => void;
  items: LibraryListItem[];
  counts: Record<LibrarySegment, number>;
  /** Total de títulos salvos (todas as marcações). */
  totalCount: number;
  kindFilter: LibraryKindFilter;
  setKindFilter: (kind: LibraryKindFilter) => void;
  /** Gênero selecionado no filtro — null mostra todos. */
  genreFilter: number | null;
  setGenreFilter: (genreId: number | null) => void;
  /** Nota TMDB mínima — null mostra todos. */
  minRating: number | null;
  setMinRating: (rating: number | null) => void;
  /** Gêneros presentes no segmento atual (opções do filtro). */
  genreOptions: LibraryGenreOption[];
  hasActiveFilters: boolean;
  clearFilters: () => void;
  /** Sorteia um item do segmento atual (roleta "não sei o que assistir"). */
  pickRandom: () => LibraryListItem | undefined;
  clearHistory: () => void;
  removeFromHistory: (id: number, kind: MediaKind) => void;
}

export function useLibraryViewModel(): LibraryViewModel {
  const { entries, isSignedIn, isLoading } = useLibraryEntries();
  const historyEntries = useHistory((s) => s.entries);
  const clearHistory = useHistory((s) => s.clear);
  const removeFromHistory = useHistory((s) => s.remove);
  const [segment, setSegmentState] = useState<LibrarySegment>('watchlist');
  const [kindFilter, setKindFilter] = useState<LibraryKindFilter>('all');
  const [genreFilter, setGenreFilter] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);

  // Trocar de lista reseta os filtros — evita levar "só filmes" ou um
  // gênero/nota mínima de um segmento pro outro sem o usuário perceber.
  const setSegment = useCallback((next: LibrarySegment) => {
    setSegmentState(next);
    setKindFilter('all');
    setGenreFilter(null);
    setMinRating(null);
  }, []);

  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();

  const lists = useMemo<Record<LibrarySegment, LibraryListItem[]>>(() => {
    const watchlist = entries
      .filter((e) => e.watchlist)
      .map((e) => ({ id: e.id, kind: e.kind, snapshot: e.snapshot, timestamp: e.addedAt }))
      .sort((a, b) => b.timestamp - a.timestamp);

    const watched = entries
      .filter((e) => e.watched)
      .map((e) => ({
        id: e.id,
        kind: e.kind,
        snapshot: e.snapshot,
        rating: e.rating,
        timestamp: e.watchedAt ?? e.addedAt,
      }))
      .sort((a, b) => b.timestamp - a.timestamp);

    const favorites = entries
      .filter((e) => e.favorite)
      .map((e) => ({
        id: e.id,
        kind: e.kind,
        snapshot: e.snapshot,
        rating: e.watched ? e.rating : undefined,
        timestamp: e.addedAt,
      }))
      .sort((a, b) => b.timestamp - a.timestamp);

    const history = historyEntries.map((e) => ({
      id: e.id,
      kind: e.kind,
      snapshot: e.snapshot,
      timestamp: e.viewedAt,
    }));

    return { watchlist, watched, favorites, history };
  }, [entries, historyEntries]);

  const counts = useMemo<Record<LibrarySegment, number>>(
    () => ({
      watchlist: lists.watchlist.length,
      watched: lists.watched.length,
      favorites: lists.favorites.length,
      history: lists.history.length,
    }),
    [lists],
  );

  const items = useMemo(
    () =>
      lists[segment].filter((item) => {
        if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
        if (genreFilter !== null && !(item.snapshot.genreIds ?? []).includes(genreFilter)) {
          return false;
        }
        if (minRating !== null && (item.snapshot.voteAverage ?? 0) < minRating) return false;
        return true;
      }),
    [lists, segment, kindFilter, genreFilter, minRating],
  );

  const genreOptions = useMemo<LibraryGenreOption[]>(() => {
    const names = new Map<number, string>();
    for (const g of movieGenres.data?.genres ?? []) names.set(g.id, g.name);
    for (const g of tvGenres.data?.genres ?? []) if (!names.has(g.id)) names.set(g.id, g.name);

    const present = new Set<number>();
    for (const item of lists[segment]) {
      if (kindFilter !== 'all' && item.kind !== kindFilter) continue;
      for (const genreId of item.snapshot.genreIds ?? []) present.add(genreId);
    }

    return [...present]
      .filter((id) => names.has(id))
      .map((id) => ({ id, name: names.get(id)! }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [lists, segment, kindFilter, movieGenres.data, tvGenres.data]);

  const hasActiveFilters = kindFilter !== 'all' || genreFilter !== null || minRating !== null;

  const clearFilters = useCallback(() => {
    setKindFilter('all');
    setGenreFilter(null);
    setMinRating(null);
  }, []);

  const pickRandom = useCallback(() => {
    if (items.length === 0) return undefined;
    return items[Math.floor(Math.random() * items.length)];
  }, [items]);

  return {
    isSignedIn,
    isLoading,
    segment,
    setSegment,
    items,
    counts,
    totalCount: entries.length,
    kindFilter,
    setKindFilter,
    genreFilter,
    setGenreFilter,
    minRating,
    setMinRating,
    genreOptions,
    hasActiveFilters,
    clearFilters,
    pickRandom,
    clearHistory,
    removeFromHistory,
  };
}
