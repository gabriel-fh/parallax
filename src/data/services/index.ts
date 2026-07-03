/**
 * Ponto único de acesso aos serviços do backend (Supabase).
 *
 * - `authService`    — Supabase Auth (e-mail/senha, Google OAuth, conexões).
 * - `profileService` — tabela `profiles` (username, avatar, capa, streaming).
 * - `libraryService` — listas + cache parcial de mídia (regra do UPSERT).
 */
export { authService } from './authService';
export type { SignUpResult } from './authService';
export { profileService } from './profileService';
export type { ProfileUpdate } from './profileService';
export {
  libraryService,
  mediaRowToSnapshot,
  movieSummaryToUpsertInput,
  snapshotToUpsertInput,
  trendingItemsToUpsertInputs,
  tvSummaryToUpsertInput,
} from './libraryService';

/** Usuário exibido na UI — derivado de `profiles` + sessão do Supabase. */
export interface AppUser {
  id: string;
  name: string;
  email: string;
  username: string | null;
  avatarUrl: string | null;
}
