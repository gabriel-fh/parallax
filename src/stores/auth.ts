import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';
import { configureAppAuth } from '@/src/data/api/client';
import { authApi, libraryApi, type AppUser } from '@/src/data/services';
import { useLibrary } from './library';

interface AuthState {
  user: AppUser | null;
  accessToken: string | null;
  pending: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      pending: false,

      signIn: async (email, password) => {
        set({ pending: true });
        try {
          const session = await authApi.signIn(email, password);
          set({ user: session.user, accessToken: session.accessToken });
          // Ao logar, mescla a biblioteca remota com a local (remota vence)
          const remote = await libraryApi.pull();
          if (remote.length > 0) useLibrary.getState().replaceAll(remote);
          await libraryApi.push(useLibrary.getState().entries);
        } finally {
          set({ pending: false });
        }
      },

      signUp: async (name, email, password) => {
        set({ pending: true });
        try {
          const session = await authApi.signUp(name, email, password);
          set({ user: session.user, accessToken: session.accessToken });
          await libraryApi.push(useLibrary.getState().entries);
        } finally {
          set({ pending: false });
        }
      },

      signOut: async () => {
        await authApi.signOut().catch(() => {});
        set({ user: null, accessToken: null });
      },
    }),
    {
      name: 'parallax:auth',
      version: 1,
      storage: createJSONStorage(() => appStorage),
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
    },
  ),
);

/**
 * Liga o interceptor Bearer do appClient a este store.
 * Chamado uma vez no bootstrap (app/_layout.tsx).
 */
export function bootstrapAuth(): void {
  configureAppAuth({
    getAccessToken: () => useAuth.getState().accessToken,
    onAuthError: () => {
      useAuth.getState().signOut().catch(() => {});
    },
  });
}

/** Sincroniza a biblioteca com o backend a cada mudança (debounced). */
export function bootstrapLibrarySync(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  useLibrary.subscribe((state) => {
    if (!useAuth.getState().accessToken) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      libraryApi.push(state.entries).catch(() => {});
    }, 2_000);
  });
}
