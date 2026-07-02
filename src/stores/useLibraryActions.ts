import { useCallback, useRef } from 'react';
import { useLibrary, type LibraryEntry, type MediaSnapshot } from './library';
import type { MediaKind } from '@/src/data/api/types';

export interface LibraryActions {
  entry: LibraryEntry | undefined;
  favorite: boolean;
  watchlist: boolean;
  watched: boolean;
  rating: number | undefined;
  toggleFavorite: () => void;
  toggleWatchlist: () => void;
  toggleWatched: () => void;
  setRating: (rating: number | undefined) => void;
}

/**
 * Liga uma mídia (filme/série) à biblioteca do usuário.
 * O `snapshot` é gravado junto para a Biblioteca renderizar offline.
 */
export function useLibraryActions(
  id: number,
  kind: MediaKind,
  snapshot: MediaSnapshot,
): LibraryActions {
  const entry = useLibrary((s) => s.entries.find((e) => e.id === id && e.kind === kind));
  const doFavorite = useLibrary((s) => s.toggleFavorite);
  const doWatchlist = useLibrary((s) => s.toggleWatchlist);
  const doWatched = useLibrary((s) => s.toggleWatched);
  const doRating = useLibrary((s) => s.setRating);

  // Ref para o callback sempre gravar o snapshot mais recente sem
  // recriar as funções a cada render (snapshot é um objeto novo por render)
  const snapRef = useRef(snapshot);
  snapRef.current = snapshot;

  const toggleFavorite = useCallback(
    () => doFavorite(id, kind, snapRef.current),
    [doFavorite, id, kind],
  );
  const toggleWatchlist = useCallback(
    () => doWatchlist(id, kind, snapRef.current),
    [doWatchlist, id, kind],
  );
  const toggleWatched = useCallback(
    () => doWatched(id, kind, snapRef.current),
    [doWatched, id, kind],
  );
  const setRating = useCallback(
    (rating: number | undefined) => doRating(id, kind, rating),
    [doRating, id, kind],
  );

  return {
    entry,
    favorite: entry?.favorite ?? false,
    watchlist: entry?.watchlist ?? false,
    watched: entry?.watched ?? false,
    rating: entry?.rating,
    toggleFavorite,
    toggleWatchlist,
    toggleWatched,
    setRating,
  };
}
