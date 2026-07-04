/**
 * Estado da sessão Supabase, observável pela camada de dados e pelos stores.
 *
 * A sessão em si é persistida pelo supabase-js (AsyncStorage); aqui só a
 * espelhamos em memória para hooks (`useSession`) e para código imperativo
 * (`getSessionUserId`). `startSessionListener` é chamado uma vez no bootstrap.
 */
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { authStorageKey, supabase } from './client';

interface SessionState {
  session: Session | null;
  /** 'loading' até a primeira leitura do storage terminar. */
  status: 'loading' | 'ready';
}

export const useSession = create<SessionState>(() => ({
  session: null,
  status: 'loading',
}));

export const getSessionUserId = (): string | null =>
  useSession.getState().session?.user.id ?? null;

let started = false;

export function startSessionListener(
  onChange?: (event: AuthChangeEvent, session: Session | null) => void,
): void {
  if (started) return;
  started = true;

  supabase.auth
    .getSession()
    .then(({ data }) => useSession.setState({ session: data.session, status: 'ready' }))
    .catch(() => useSession.setState({ status: 'ready' }));

  supabase.auth.onAuthStateChange((event, session) => {
    useSession.setState({ session, status: 'ready' });
    onChange?.(event, session);
  });
}

/**
 * Fallback de sign-out: encerra a sessão só neste aparelho quando a
 * revogação no servidor falha (rede/5xx). Nesse caso o supabase-js NÃO
 * remove a sessão local nem emite SIGNED_OUT — sem isso o app fica
 * "logado para sempre". Tenta o caminho oficial (scope local) e, se a
 * sessão sobreviver, remove o storage diretamente. O chamador é
 * responsável pela limpeza de estado do app (o evento pode não disparar).
 */
export async function clearLocalSession(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  if (useSession.getState().session) {
    await AsyncStorage.removeItem(authStorageKey).catch(() => {});
    useSession.setState({ session: null, status: 'ready' });
  }
}
