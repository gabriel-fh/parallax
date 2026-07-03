/**
 * Biblioteca no Supabase — listas de sistema (watchlist / favorites /
 * watched) + cache parcial de mídia.
 *
 * Fluxo de escrita (regra do UPSERT):
 *   1. O snapshot do TMDB passa pela RPC `upsert_media` (security definer),
 *      que atualiza o cache (`media`) e devolve a linha canônica.
 *   2. O item é ligado/desligado da lista do usuário em `list_items`.
 * As listas do usuário leem SEMPRE do banco — nunca do TMDB — então poster
 * e metadados ficam consistentes em todo o app.
 */
import { supabase } from '@/src/data/supabase/client';
import type { ListSlug, MediaRow, UpsertMediaInput } from '@/src/data/supabase/types';
import type { MediaKind, MovieSummary, TrendingItem, TvSummary } from '@/src/data/api/types';
import type { LibraryEntry, MediaSnapshot } from '@/src/stores/library';

const UPSERT_CHUNK = 100;

export function snapshotToUpsertInput(
  tmdbId: number,
  kind: MediaKind,
  snapshot: MediaSnapshot,
): UpsertMediaInput {
  return {
    tmdb_id: tmdbId,
    media_type: kind,
    title: snapshot.title,
    poster_path: snapshot.posterPath,
    backdrop_path: snapshot.backdropPath,
    release_date: snapshot.date || null,
    vote_average: snapshot.voteAverage ?? null,
    genre_ids: snapshot.genreIds ?? [],
    runtime_minutes: snapshot.runtimeMinutes ?? null,
  };
}

export function movieSummaryToUpsertInput(movie: MovieSummary): UpsertMediaInput {
  return {
    tmdb_id: movie.id,
    media_type: 'movie',
    title: movie.title,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date || null,
    vote_average: movie.vote_average ?? null,
    genre_ids: movie.genre_ids ?? [],
    runtime_minutes: null,
  };
}

export function tvSummaryToUpsertInput(tv: TvSummary): UpsertMediaInput {
  return {
    tmdb_id: tv.id,
    media_type: 'tv',
    title: tv.name,
    poster_path: tv.poster_path,
    backdrop_path: tv.backdrop_path,
    release_date: tv.first_air_date || null,
    vote_average: tv.vote_average ?? null,
    genre_ids: tv.genre_ids ?? [],
    runtime_minutes: null,
  };
}

/** Filtra pessoas e itens incompletos de resultados mistos (trending/busca). */
export function trendingItemsToUpsertInputs(items: TrendingItem[]): UpsertMediaInput[] {
  const out: UpsertMediaInput[] = [];
  for (const item of items) {
    if (item.media_type === 'movie' && item.id && item.title) {
      out.push(movieSummaryToUpsertInput(item as MovieSummary));
    } else if (item.media_type === 'tv' && item.id && item.name) {
      out.push(tvSummaryToUpsertInput(item as TvSummary));
    }
  }
  return out;
}

export function mediaRowToSnapshot(row: MediaRow): MediaSnapshot {
  return {
    title: row.title,
    posterPath: row.poster_path,
    backdropPath: row.backdrop_path,
    date: row.release_date ?? undefined,
    voteAverage: row.vote_average ?? undefined,
    genreIds: row.genre_ids,
    runtimeMinutes: row.runtime_minutes ?? undefined,
  };
}

const keyOf = (tmdbId: number, kind: MediaKind) => `${kind}-${tmdbId}`;

// IDs das listas de sistema, resolvidos uma vez por usuário.
const listIdsCache = new Map<string, Record<ListSlug, string>>();

async function getListIds(userId: string): Promise<Record<ListSlug, string>> {
  const cached = listIdsCache.get(userId);
  if (cached) return cached;

  const { data, error } = await supabase
    .from('user_lists')
    .select('id, slug')
    .eq('user_id', userId)
    .not('slug', 'is', null);
  if (error) throw error;

  const ids = {} as Record<ListSlug, string>;
  for (const row of data ?? []) ids[row.slug as ListSlug] = row.id;
  if (!ids.watchlist || !ids.favorites || !ids.watched) {
    throw new Error('Listas de sistema não encontradas para o usuário');
  }
  listIdsCache.set(userId, ids);
  return ids;
}

export const libraryService = {
  /** Limpa caches em memória (logout). */
  reset: (): void => {
    listIdsCache.clear();
  },

  /**
   * UPSERT no cache de mídia — usado tanto ao salvar um título quanto pelo
   * sync em background da Home/Pesquisa. Devolve as linhas canônicas.
   */
  upsertMedia: async (items: UpsertMediaInput[]): Promise<MediaRow[]> => {
    const rows: MediaRow[] = [];
    for (let i = 0; i < items.length; i += UPSERT_CHUNK) {
      const { data, error } = await supabase.rpc('upsert_media', {
        items: items.slice(i, i + UPSERT_CHUNK),
      });
      if (error) throw error;
      rows.push(...((data ?? []) as MediaRow[]));
    }
    return rows;
  },

  /** Lê a biblioteca inteira do banco e devolve no formato do app. */
  fetchLibrary: async (userId: string): Promise<LibraryEntry[]> => {
    const { data, error } = await supabase
      .from('list_items')
      .select(
        'rating, added_at, watched_at, list:user_lists!inner(slug, user_id), media:media!inner(*)',
      )
      .eq('list.user_id', userId)
      .not('list.slug', 'is', null);
    if (error) throw error;

    const byKey = new Map<string, LibraryEntry>();
    for (const raw of data ?? []) {
      const row = raw as unknown as {
        rating: number | null;
        added_at: string;
        watched_at: string | null;
        list: { slug: ListSlug };
        media: MediaRow;
      };
      const key = keyOf(row.media.tmdb_id, row.media.media_type);
      const addedAt = Date.parse(row.added_at);
      const entry = byKey.get(key) ?? {
        id: row.media.tmdb_id,
        kind: row.media.media_type,
        favorite: false,
        watchlist: false,
        watched: false,
        addedAt,
        snapshot: mediaRowToSnapshot(row.media),
      };
      entry.addedAt = Math.min(entry.addedAt, addedAt);
      if (row.list.slug === 'favorites') entry.favorite = true;
      if (row.list.slug === 'watchlist') entry.watchlist = true;
      if (row.list.slug === 'watched') {
        entry.watched = true;
        entry.rating = row.rating ?? undefined;
        entry.watchedAt = row.watched_at ? Date.parse(row.watched_at) : addedAt;
      }
      byKey.set(key, entry);
    }
    return [...byKey.values()];
  },

  /**
   * Liga/desliga um título em uma lista de sistema. O snapshot passa antes
   * pelo `upsert_media`, garantindo o poster mais atual no banco.
   */
  setMembership: async (params: {
    userId: string;
    tmdbId: number;
    kind: MediaKind;
    snapshot: MediaSnapshot;
    slug: ListSlug;
    on: boolean;
  }): Promise<void> => {
    const { userId, tmdbId, kind, snapshot, slug, on } = params;
    const [media] = await libraryService.upsertMedia([
      snapshotToUpsertInput(tmdbId, kind, snapshot),
    ]);
    if (!media) throw new Error('Falha ao registrar o título no banco');
    const listIds = await getListIds(userId);

    if (on) {
      const { error } = await supabase.from('list_items').upsert(
        {
          list_id: listIds[slug],
          media_id: media.id,
          watched_at: slug === 'watched' ? new Date().toISOString() : null,
        },
        { onConflict: 'list_id,media_id', ignoreDuplicates: true },
      );
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('list_items')
        .delete()
        .eq('list_id', listIds[slug])
        .eq('media_id', media.id);
      if (error) throw error;
    }
  },

  /** Nota pessoal 1–10 — só existe em "Assistidos". */
  setRating: async (params: {
    userId: string;
    tmdbId: number;
    kind: MediaKind;
    rating: number | null;
  }): Promise<void> => {
    const { userId, tmdbId, kind, rating } = params;
    const listIds = await getListIds(userId);

    const { data: media, error: mediaError } = await supabase
      .from('media')
      .select('id')
      .eq('tmdb_id', tmdbId)
      .eq('media_type', kind)
      .maybeSingle();
    if (mediaError) throw mediaError;
    if (!media) return;

    const { error } = await supabase
      .from('list_items')
      .update({ rating })
      .eq('list_id', listIds.watched)
      .eq('media_id', media.id);
    if (error) throw error;
  },

  /**
   * Migração: empurra entradas locais (AsyncStorage antigo) para o banco.
   * Não sobrescreve itens que já existem remotamente (ignoreDuplicates).
   */
  pushEntries: async (userId: string, entries: LibraryEntry[]): Promise<void> => {
    if (entries.length === 0) return;

    const mediaRows = await libraryService.upsertMedia(
      entries.map((e) => snapshotToUpsertInput(e.id, e.kind, e.snapshot)),
    );
    const mediaIdByKey = new Map(mediaRows.map((m) => [keyOf(m.tmdb_id, m.media_type), m.id]));
    const listIds = await getListIds(userId);

    const items: {
      list_id: string;
      media_id: string;
      rating: number | null;
      added_at: string;
      watched_at: string | null;
    }[] = [];
    for (const entry of entries) {
      const mediaId = mediaIdByKey.get(keyOf(entry.id, entry.kind));
      if (!mediaId) continue;
      const base = {
        media_id: mediaId,
        rating: null as number | null,
        added_at: new Date(entry.addedAt).toISOString(),
        watched_at: null as string | null,
      };
      if (entry.watchlist) items.push({ ...base, list_id: listIds.watchlist });
      if (entry.favorite) items.push({ ...base, list_id: listIds.favorites });
      if (entry.watched) {
        items.push({
          ...base,
          list_id: listIds.watched,
          rating: entry.rating ?? null,
          watched_at: new Date(entry.watchedAt ?? entry.addedAt).toISOString(),
        });
      }
    }
    if (items.length === 0) return;

    const { error } = await supabase
      .from('list_items')
      .upsert(items, { onConflict: 'list_id,media_id', ignoreDuplicates: true });
    if (error) throw error;
  },
};
