import { useCallback, useRef } from 'react';
import { useLibraryEntries, useLibraryMutations } from '@/src/data/queries/library';
import type { MediaKind } from '@/src/data/api/types';
import type { LibraryEntry, MediaSnapshot } from './library';
import { useAuthGate } from './authGate';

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
 * Liga uma mídia (filme/série) à biblioteca do usuário no Supabase.
 * Sem sessão, qualquer ação abre o modal de login (useAuthGate) — a UI
 * das telas de detalhe não precisa saber de autenticação.
 */
export function useLibraryActions(
  id: number,
  kind: MediaKind,
  snapshot: MediaSnapshot,
): LibraryActions {
  const { entries } = useLibraryEntries();
  const { toggle, setRating: mutateRating, isSignedIn } = useLibraryMutations();
  const openAuthGate = useAuthGate((s) => s.open);

  const entry = entries.find((e) => e.id === id && e.kind === kind);

  // Ref para o callback sempre gravar o snapshot mais recente sem
  // recriar as funções a cada render (snapshot é um objeto novo por render)
  const snapRef = useRef(snapshot);
  snapRef.current = snapshot;

  const guarded = useCallback(
    (action: () => void) => {
      if (!isSignedIn) {
        openAuthGate();
        return;
      }
      action();
    },
    [isSignedIn, openAuthGate],
  );

  const toggleFavorite = useCallback(
    () => guarded(() => toggle({ tmdbId: id, kind, snapshot: snapRef.current, toggle: 'favorite' })),
    [guarded, toggle, id, kind],
  );
  const toggleWatchlist = useCallback(
    () => guarded(() => toggle({ tmdbId: id, kind, snapshot: snapRef.current, toggle: 'watchlist' })),
    [guarded, toggle, id, kind],
  );
  const toggleWatched = useCallback(
    () => guarded(() => toggle({ tmdbId: id, kind, snapshot: snapRef.current, toggle: 'watched' })),
    [guarded, toggle, id, kind],
  );
  const setRating = useCallback(
    (rating: number | undefined) => guarded(() => mutateRating({ tmdbId: id, kind, rating })),
    [guarded, mutateRating, id, kind],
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
