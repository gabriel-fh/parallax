/**
 * Mock local de autenticação — simula um backend usando o storage do app.
 *
 * ⚠ Apenas para desenvolvimento: a senha é guardada com um hash simples,
 * sem sal, no storage local. Ao plugar o backend real (EXPO_PUBLIC_APP_API_URL),
 * `authApi.remote.ts` substitui este arquivo automaticamente.
 */
import { storageGet, storageSet } from '@/src/shared/lib/storage';
import type { AppUser, AuthApi, AuthSession } from './types';

const ACCOUNTS_KEY = 'parallax:mock-accounts';

interface MockAccount {
  user: AppUser;
  passwordHash: string;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// djb2 — suficiente para um mock; NUNCA usar em produção
function weakHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

async function getAccounts(): Promise<MockAccount[]> {
  return (await storageGet<MockAccount[]>(ACCOUNTS_KEY)) ?? [];
}

function toSession(user: AppUser): AuthSession {
  return { user, accessToken: `mock-token-${user.id}` };
}

export const localAuthApi: AuthApi = {
  signUp: async (name, email, password) => {
    await sleep(600); // simula latência de rede
    const accounts = await getAccounts();
    const normalized = normalizeEmail(email);
    if (accounts.some((a) => a.user.email === normalized)) {
      throw new Error('Já existe uma conta com este e-mail.');
    }
    const user: AppUser = {
      id: `local-${Date.now()}`,
      name: name.trim(),
      email: normalized,
    };
    await storageSet(ACCOUNTS_KEY, [
      ...accounts,
      { user, passwordHash: weakHash(password) },
    ]);
    return toSession(user);
  },

  signIn: async (email, password) => {
    await sleep(600);
    const accounts = await getAccounts();
    const account = accounts.find((a) => a.user.email === normalizeEmail(email));
    if (!account || account.passwordHash !== weakHash(password)) {
      throw new Error('E-mail ou senha incorretos.');
    }
    return toSession(account.user);
  },

  signOut: async () => {
    await sleep(200);
  },
};
