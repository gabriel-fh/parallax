import { configureAppAuth } from "@/src/data/api/client";
import { authApi, libraryApi, type AppUser } from "@/src/data/services";
import { appStorage } from "@/src/shared/lib/storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useLibrary, type LibraryEntry } from "./library";
import { useProfile } from "./profile";

interface AuthState {
  user: AppUser | null;
  accessToken: string | null;
  pending: boolean;
  mergePrompt: LibraryEntry[];
  dismissMergePrompt: () => void;
  confirmMergePrompt: () => Promise<void>;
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
      mergePrompt: [],

      dismissMergePrompt: () => set({ mergePrompt: [] }),

      confirmMergePrompt: async () => {
        const localEntries = useLibrary.getState().entries;
        if (localEntries.length === 0) {
          set({ mergePrompt: [] });
          return;
        }

        const remote = await libraryApi.pull();
        const localUnique = localEntries.filter(
          (entry) =>
            !remote.some((remoteEntry) => `${remoteEntry.kind}-${remoteEntry.id}` === `${entry.kind}-${entry.id}`),
        );
        const merged = [...remote, ...localUnique];
        useLibrary.getState().replaceAll(merged);
        await libraryApi.push(merged);
        set({ mergePrompt: [] });
      },

      signIn: async (email, password) => {
        set({ pending: true });
        try {
          const session = await authApi.signIn(email, password);
          set({ user: session.user, accessToken: session.accessToken });
          const remote = await libraryApi.pull();
          const localEntries = useLibrary.getState().entries;
          const hasRemoteEntries = remote.length > 0;
          const hasLocalEntries = localEntries.length > 0;
          const localUnique = localEntries.filter(
            (entry) =>
              !remote.some((remoteEntry) => `${remoteEntry.kind}-${remoteEntry.id}` === `${entry.kind}-${entry.id}`),
          );

          if (hasLocalEntries && localUnique.length > 0) {
            set({ mergePrompt: localUnique });
          } else if (hasRemoteEntries) {
            useLibrary.getState().replaceAll(remote);
          } else {
            useLibrary.getState().replaceAll([]);
          }
        } finally {
          set({ pending: false });
        }
      },

      signUp: async (name, email, password) => {
        set({ pending: true });
        try {
          const session = await authApi.signUp(name, email, password);
          set({ user: session.user, accessToken: session.accessToken });
          const localEntries = useLibrary.getState().entries;
          const remote = await libraryApi.pull();
          const localUnique = localEntries.filter(
            (entry) =>
              !remote.some((remoteEntry) => `${remoteEntry.kind}-${remoteEntry.id}` === `${entry.kind}-${entry.id}`),
          );

          if (localUnique.length > 0) {
            set({ mergePrompt: localUnique });
          } else if (remote.length > 0) {
            useLibrary.getState().replaceAll(remote);
            await libraryApi.push(useLibrary.getState().entries);
          } else {
            useLibrary.getState().replaceAll([]);
            await libraryApi.push(useLibrary.getState().entries);
          }
        } finally {
          set({ pending: false });
        }
      },

      signOut: async () => {
        await authApi.signOut().catch(() => {});
        useLibrary.getState().replaceAll([]);
        set({ user: null, accessToken: null, mergePrompt: [] });
      },
    }),
    {
      name: "parallax:auth",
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
      useAuth
        .getState()
        .signOut()
        .catch(() => {});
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
