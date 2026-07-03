/**
 * Biblioteca do usuário via React Query (fonte: Supabase).
 *
 * Orquestração do sync TMDB → Supabase → App:
 *   - Home/Pesquisa continuam lendo do TMDB (rápido, cacheado pelo React
 *     Query), mas cada página exibida é empurrada em background para a RPC
 *     `upsert_media` (useTmdbCacheSync) — o cache do banco fica sempre com
 *     o poster/nota mais recentes.
 *   - As telas de listas leem SOMENTE do Supabase (useLibraryEntries), já
 *     consistente com o que a Home mostrou, sem novas chamadas ao TMDB.
 *   - Escritas passam por useLibraryMutations: upsert do snapshot no cache
 *     de mídia + vínculo em `list_items`, com update otimista local.
 */
import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/src/data/queryClient';
import { libraryService } from '@/src/data/services/libraryService';
import { toast } from '@/src/stores/toast';
import { hasSupabase } from '@/src/data/supabase/client';
import { useSession } from '@/src/data/supabase/session';
import type { UpsertMediaInput } from '@/src/data/supabase/types';
import type { MediaKind } from '@/src/data/api/types';
import type { LibraryEntry, MediaSnapshot } from '@/src/stores/library';

const LIBRARY_STALE_TIME = 1000 * 60 * 2;

export interface LibraryEntriesResult {
  entries: LibraryEntry[];
  isSignedIn: boolean;
  isLoading: boolean;
  error: unknown;
}

/** Entradas da biblioteca (vazio sem sessão). Substitui o antigo store local. */
export function useLibraryEntries(): LibraryEntriesResult {
  const session = useSession((s) => s.session);
  const userId = session?.user.id;

  const query = useQuery({
    queryKey: queryKeys.library.all(userId ?? 'anon'),
    queryFn: () => libraryService.fetchLibrary(userId!),
    enabled: hasSupabase && !!userId,
    staleTime: LIBRARY_STALE_TIME,
  });

  return {
    entries: query.data ?? [],
    isSignedIn: !!userId,
    isLoading: !!userId && query.isPending,
    error: query.error,
  };
}

export type LibraryToggleKind = 'favorite' | 'watchlist' | 'watched';

interface ToggleInput {
  tmdbId: number;
  kind: MediaKind;
  snapshot: MediaSnapshot;
  toggle: LibraryToggleKind;
}

interface RatingInput {
  tmdbId: number;
  kind: MediaKind;
  rating: number | undefined;
}

const entryKey = (id: number, kind: MediaKind) => `${kind}-${id}`;

/** Replica no cache do React Query a semântica do antigo store local. */
function applyToggle(entries: LibraryEntry[], input: ToggleInput): LibraryEntry[] {
  const { tmdbId, kind, snapshot, toggle } = input;
  const existing = entries.find((e) => entryKey(e.id, e.kind) === entryKey(tmdbId, kind));
  const base: LibraryEntry = existing ?? {
    id: tmdbId,
    kind,
    favorite: false,
    watchlist: false,
    watched: false,
    addedAt: Date.now(),
    snapshot,
  };

  let next: LibraryEntry = { ...base, snapshot };
  if (toggle === 'favorite') next = { ...next, favorite: !next.favorite };
  if (toggle === 'watchlist') next = { ...next, watchlist: !next.watchlist };
  if (toggle === 'watched') {
    const watched = !next.watched;
    next = {
      ...next,
      watched,
      // Marcar como assistido tira de "quero ver"; desmarcar limpa a nota
      watchlist: watched ? false : next.watchlist,
      watchedAt: watched ? Date.now() : undefined,
      rating: watched ? next.rating : undefined,
    };
  }

  const rest = entries.filter((e) => entryKey(e.id, e.kind) !== entryKey(tmdbId, kind));
  if (!next.favorite && !next.watchlist && !next.watched) return rest;
  return [...rest, next];
}

/** Persiste o toggle no Supabase (upsert do snapshot + list_items). */
async function persistToggle(
  userId: string,
  input: ToggleInput,
  next: LibraryEntry | undefined,
): Promise<void> {
  const { tmdbId, kind, snapshot, toggle } = input;
  const on = next ? next[toggle === 'favorite' ? 'favorite' : toggle === 'watchlist' ? 'watchlist' : 'watched'] : false;
  const common = { userId, tmdbId, kind, snapshot };

  if (toggle === 'watched' && on) {
    // Regra de negócio: assistido sai de "quero ver"
    await libraryService.setMembership({ ...common, slug: 'watched', on: true });
    await libraryService.setMembership({ ...common, slug: 'watchlist', on: false });
    return;
  }
  const slug = toggle === 'favorite' ? 'favorites' : toggle === 'watchlist' ? 'watchlist' : 'watched';
  await libraryService.setMembership({ ...common, slug, on });
}

export interface LibraryMutations {
  toggle: (input: ToggleInput) => void;
  setRating: (input: RatingInput) => void;
  isSignedIn: boolean;
}

export function useLibraryMutations(): LibraryMutations {
  const queryClient = useQueryClient();
  const session = useSession((s) => s.session);
  const userId = session?.user.id;
  const key = queryKeys.library.all(userId ?? 'anon');

  const toggleMutation = useMutation({
    mutationFn: async (input: ToggleInput) => {
      const entries = queryClient.getQueryData<LibraryEntry[]>(key) ?? [];
      const next = entries.find(
        (e) => entryKey(e.id, e.kind) === entryKey(input.tmdbId, input.kind),
      );
      await persistToggle(userId!, input, next);
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<LibraryEntry[]>(key) ?? [];
      queryClient.setQueryData<LibraryEntry[]>(key, applyToggle(previous, input));
      return { previous };
    },
    onError: (err, _input, context) => {
      if (context) queryClient.setQueryData(key, context.previous);
      console.warn('[library] toggle falhou:', err);
      toast('Não foi possível salvar na lista', 'alert-circle');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });

  const ratingMutation = useMutation({
    mutationFn: (input: RatingInput) =>
      libraryService.setRating({
        userId: userId!,
        tmdbId: input.tmdbId,
        kind: input.kind,
        rating: input.rating ?? null,
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<LibraryEntry[]>(key) ?? [];
      queryClient.setQueryData<LibraryEntry[]>(
        key,
        previous.map((e) =>
          entryKey(e.id, e.kind) === entryKey(input.tmdbId, input.kind)
            ? { ...e, rating: input.rating }
            : e,
        ),
      );
      return { previous };
    },
    onError: (err, _input, context) => {
      if (context) queryClient.setQueryData(key, context.previous);
      console.warn('[library] avaliação falhou:', err);
      toast('Não foi possível salvar a avaliação', 'alert-circle');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });

  return {
    toggle: (input) => {
      if (!userId) return;
      toggleMutation.mutate(input);
    },
    setRating: (input) => {
      if (!userId) return;
      ratingMutation.mutate(input);
    },
    isSignedIn: !!userId,
  };
}

// ---------------------------------------------------------------------------
// Regra do UPSERT — sync em background do que a Home/Pesquisa exibiu
// ---------------------------------------------------------------------------

const syncedKeys = new Set<string>();

/**
 * Empurra os itens exibidos (Home/Pesquisa) para o cache `media` do Supabase
 * em background — fire-and-forget, deduplicado por sessão de app, em lote.
 * A UI renderiza o TMDB imediatamente; as LISTAS leem do banco já atualizado.
 */
export function useTmdbCacheSync(items: UpsertMediaInput[]): void {
  const session = useSession((s) => s.session);
  const userId = session?.user.id;
  const pending = useRef<Map<string, UpsertMediaInput>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!hasSupabase || !userId || items.length === 0) return;

    for (const item of items) {
      const key = `${item.media_type}-${item.tmdb_id}`;
      if (syncedKeys.has(key)) continue;
      syncedKeys.add(key);
      pending.current.set(key, item);
    }
    if (pending.current.size === 0) return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const batch = [...pending.current.values()];
      pending.current.clear();
      libraryService.upsertMedia(batch).catch(() => {
        // Falhou (offline?) — permite nova tentativa na próxima exibição
        for (const item of batch) syncedKeys.delete(`${item.media_type}-${item.tmdb_id}`);
      });
    }, 1500);
  }, [items, userId]);
}
