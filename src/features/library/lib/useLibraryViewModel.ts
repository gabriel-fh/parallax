import { useCallback, useMemo, useState } from 'react';
import { useLibrary, type MediaSnapshot } from '@/src/stores/library';
import { useHistory } from '@/src/stores/history';
import type { MediaKind } from '@/src/data/api/types';
import type { StatGridItem } from '@/src/shared/ui';

export type LibrarySegment = 'watchlist' | 'watched' | 'favorites' | 'history';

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

export interface LibraryViewModel {
  segment: LibrarySegment;
  setSegment: (segment: LibrarySegment) => void;
  items: LibraryListItem[];
  counts: Record<LibrarySegment, number>;
  stats: StatGridItem[];
  /** Sorteia um item do segmento atual (roleta "não sei o que assistir"). */
  pickRandom: () => LibraryListItem | undefined;
  clearHistory: () => void;
}

const hoursLabel = (minutes: number) => {
  if (minutes <= 0) return '0h';
  const hours = Math.round(minutes / 60);
  return hours >= 1 ? `${hours}h` : `${minutes}m`;
};

export function useLibraryViewModel(): LibraryViewModel {
  const entries = useLibrary((s) => s.entries);
  const historyEntries = useHistory((s) => s.entries);
  const clearHistory = useHistory((s) => s.clear);
  const [segment, setSegment] = useState<LibrarySegment>('watchlist');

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

  const items = lists[segment];

  const stats = useMemo<StatGridItem[]>(() => {
    const movies = items.filter((i) => i.kind === 'movie').length;
    const shows = items.length - movies;

    if (segment === 'watched') {
      const minutes = items.reduce((sum, i) => sum + (i.snapshot.runtimeMinutes ?? 0), 0);
      const rated = items.filter((i) => i.rating !== undefined);
      const average =
        rated.length > 0
          ? (rated.reduce((sum, i) => sum + (i.rating ?? 0), 0) / rated.length).toFixed(1)
          : '—';
      return [
        { label: 'Títulos', value: String(items.length) },
        { label: 'Tempo de tela', value: hoursLabel(minutes) },
        { label: 'Nota média', value: average },
      ];
    }

    return [
      { label: 'Total', value: String(items.length) },
      { label: 'Filmes', value: String(movies) },
      { label: 'Séries', value: String(shows) },
    ];
  }, [items, segment]);

  const pickRandom = useCallback(() => {
    if (items.length === 0) return undefined;
    return items[Math.floor(Math.random() * items.length)];
  }, [items]);

  return { segment, setSegment, items, counts, stats, pickRandom, clearHistory };
}
