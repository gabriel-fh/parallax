/**
 * Estado da sessão Supabase, observável pela camada de dados e pelos stores.
 *
 * A sessão em si é persistida pelo supabase-js (AsyncStorage); aqui só a
 * espelhamos em memória para hooks (`useSession`) e para código imperativo
 * (`getSessionUserId`). `startSessionListener` é chamado uma vez no bootstrap.
 */
import { create } from 'zustand';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { supabase } from './client';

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
