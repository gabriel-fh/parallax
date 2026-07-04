/**
 * Cliente Supabase — único ponto de acesso ao backend.
 *
 * A sessão (única coisa persistida localmente além do histórico de busca)
 * fica no AsyncStorage via o `appStorage` compartilhado; o supabase-js
 * renova o token sozinho enquanto o app está em foreground.
 */
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** True quando o backend Supabase está configurado no .env. */
export const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Chave do AsyncStorage onde o supabase-js persiste a sessão — mesma
 * derivação do auth-js (`sb-<ref>-auth-token`). Usada apenas pelo fallback
 * de sign-out local (session.ts).
 */
export const authStorageKey = hasSupabase
  ? `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`
  : 'sb-auth-token';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // O deep link do OAuth é tratado manualmente (authService.ts).
    detectSessionInUrl: false,
  },
});

// Renovação de token só com o app em primeiro plano (recomendação Supabase).
AppState.addEventListener('change', (state) => {
  if (!hasSupabase) return;
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
