/**
 * Sync local (no-op) da biblioteca — o estado já vive persistido no aparelho
 * via zustand/persist, então "sincronizar" aqui só devolve o estado atual.
 * Quando o backend existir, `libraryApi.remote.ts` assume automaticamente.
 */
import { useLibrary } from '@/src/stores/library';
import type { LibrarySyncApi } from './types';

export const localLibraryApi: LibrarySyncApi = {
  push: async () => {},
  pull: async () => useLibrary.getState().entries,
};
