/**
 * Tipos das linhas do banco (Supabase/Postgres).
 * Espelham `supabase/migrations/20260703000000_init.sql`.
 */
import type { MediaKind } from '@/src/data/api/types';

export type ListSlug = 'watchlist' | 'favorites' | 'watched';

export interface ProfileRow {
  id: string;
  username: string | null;
  display_name: string;
  avatar_url: string | null;
  backdrop_path: string | null;
  backdrop_title: string | null;
  watch_region: string;
  provider_ids: number[];
  /** Setado ao pedir exclusão da conta — apagada de vez após 7 dias (pg_cron). */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Cache parcial do TMDB — só o necessário para os cards das listas. */
export interface MediaRow {
  id: string;
  tmdb_id: number;
  media_type: MediaKind;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  genre_ids: number[];
  runtime_minutes: number | null;
  updated_at: string;
}

export interface UserListRow {
  id: string;
  user_id: string;
  slug: ListSlug | null;
  name: string;
  is_system: boolean;
  is_public: boolean;
  created_at: string;
}

export interface ListItemRow {
  id: string;
  list_id: string;
  media_id: string;
  rating: number | null;
  added_at: string;
  watched_at: string | null;
}

/** Payload aceito pela RPC `upsert_media`. */
export interface UpsertMediaInput {
  tmdb_id: number;
  media_type: MediaKind;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  genre_ids: number[];
  runtime_minutes: number | null;
}
