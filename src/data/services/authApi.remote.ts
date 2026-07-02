/**
 * Implementação real de autenticação via backend próprio (appClient).
 * Ativada automaticamente quando EXPO_PUBLIC_APP_API_URL está definida.
 *
 * Contrato esperado do backend (ajuste os paths conforme sua API):
 *   POST /auth/register  { name, email, password } → { user, accessToken }
 *   POST /auth/login     { email, password }       → { user, accessToken }
 *   POST /auth/logout
 */
import { appClient } from '@/src/data/api/client';
import type { AuthApi, AuthSession } from './types';

export const remoteAuthApi: AuthApi = {
  signUp: async (name, email, password) => {
    const { data } = await appClient.post<AuthSession>('/auth/register', {
      name,
      email,
      password,
    });
    return data;
  },

  signIn: async (email, password) => {
    const { data } = await appClient.post<AuthSession>('/auth/login', {
      email,
      password,
    });
    return data;
  },

  signOut: async () => {
    await appClient.post('/auth/logout');
  },
};
