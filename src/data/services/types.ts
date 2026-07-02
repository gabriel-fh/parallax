import type { LibraryEntry } from '@/src/stores/library';

/** Usuário autenticado no backend próprio (ou no mock local). */
export interface AppUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthSession {
  user: AppUser;
  accessToken: string;
}

/**
 * Contrato de autenticação. Hoje implementado por `authApi.local.ts` (mock
 * persistido); quando o backend existir, `authApi.remote.ts` (appClient)
 * assume automaticamente — nenhuma tela precisa mudar.
 */
export interface AuthApi {
  signUp: (name: string, email: string, password: string) => Promise<AuthSession>;
  signIn: (email: string, password: string) => Promise<AuthSession>;
  signOut: () => Promise<void>;
}

/**
 * Contrato de sincronização da biblioteca (favoritos/watchlist/assistidos).
 * O store local é sempre a fonte de verdade da UI; o sync roda por trás.
 */
export interface LibrarySyncApi {
  /** Envia o estado local completo para o servidor. */
  push: (entries: LibraryEntry[]) => Promise<void>;
  /** Busca o estado remoto (ex.: ao logar em um novo aparelho). */
  pull: () => Promise<LibraryEntry[]>;
}
