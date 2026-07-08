/**
 * Autenticação via Supabase Auth.
 *
 * - E-mail/senha: signUpWithEmail / signInWithEmail.
 * - Google OAuth: abre o browser do sistema (expo-web-browser) e troca o
 *   deep link de retorno (`parallax://auth/callback`) por uma sessão.
 * - Conexões: linkGoogle (vincula Google a uma conta e-mail/senha) e
 *   addPassword (dá senha a uma conta criada via Google).
 */
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session, UserIdentity } from '@supabase/supabase-js';
import { supabase } from '@/src/data/supabase/client';

WebBrowser.maybeCompleteAuthSession();

// Aponta para a rota /auth (existe no expo-router): se o browser não for
// interceptado pelo openAuthSessionAsync, o deep link ainda cai na tela de
// auth, que completa a sessão via createSessionFromUrl (fallback no VM).
const redirectTo = Linking.createURL('auth');

if (__DEV__) {
  // Este valor precisa estar nos Redirect URLs do Supabase (Auth → URL
  // Configuration). Em Expo Go ele vira exp://<ip>:8081/--/auth.
  console.log('[auth] OAuth redirectTo:', redirectTo);
}

/** Extrai os params do deep link (tokens vêm no fragment `#...`). */
function parseAuthParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const raw = url.split(/[#?]/).slice(1).join('&');
  for (const pair of raw.split('&')) {
    const [key, value] = pair.split('=');
    if (key && value !== undefined) params[key] = decodeURIComponent(value);
  }
  return params;
}

/**
 * Troca o deep link de retorno do OAuth por uma sessão. Suporta os dois
 * fluxos do Supabase: implicit (tokens no fragment `#`) e PKCE (`?code=`).
 */
export async function createSessionFromUrl(url: string): Promise<Session | null> {
  const params = parseAuthParams(url);
  if (params.error_description) throw new Error(params.error_description);

  if (params.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) throw error;
    return data.session;
  }

  const { access_token, refresh_token } = params;
  if (!access_token || !refresh_token) return null;

  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw error;
  return data.session;
}

/** Abre o fluxo OAuth no browser e resolve a sessão do deep link de volta. */
async function runOAuthFlow(authUrl: string): Promise<Session | null> {
  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectTo);
  if (result.type !== 'success') return null;
  return createSessionFromUrl(result.url);
}

export interface SignUpResult {
  session: Session | null;
  /** True quando o projeto exige confirmação de e-mail antes do login. */
  needsEmailConfirmation: boolean;
}

export const authService = {
  signUpWithEmail: async (
    name: string,
    email: string,
    password: string,
  ): Promise<SignUpResult> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw error;
    return { session: data.session, needsEmailConfirmation: !data.session };
  },

  signInWithEmail: async (email: string, password: string): Promise<Session> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.session;
  },

  signInWithGoogle: async (): Promise<Session | null> => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error) throw error;
    return runOAuthFlow(data.url);
  },

  signOut: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  getSession: async (): Promise<Session | null> => {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  // -- Conexões (tela de vinculação nas configurações) ----------------------

  getIdentities: async (): Promise<UserIdentity[]> => {
    const { data, error } = await supabase.auth.getUserIdentities();
    if (error) throw error;
    return data?.identities ?? [];
  },

  /** Vincula a conta Google à conta logada (requer manual linking habilitado). */
  linkGoogle: async (): Promise<boolean> => {
    const { data, error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error) throw error;
    const session = await runOAuthFlow(data.url);
    return session !== null;
  },

  unlinkIdentity: async (identity: UserIdentity): Promise<void> => {
    const { error } = await supabase.auth.unlinkIdentity(identity);
    if (error) throw error;
  },

  /** Define uma senha para contas criadas via OAuth (habilita login por e-mail). */
  addPassword: async (password: string): Promise<void> => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  /** Troca o e-mail de login (requer "Secure email change" desativado — ver supabase/README.md). */
  updateEmail: async (email: string): Promise<void> => {
    const { error } = await supabase.auth.updateUser({ email });
    if (error) throw error;
  },
};
