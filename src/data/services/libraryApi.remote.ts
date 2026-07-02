/**
 * Sincronização da biblioteca com o backend próprio (appClient).
 * Ativada automaticamente quando EXPO_PUBLIC_APP_API_URL está definida.
 *
 * Contrato esperado do backend (ajuste os paths conforme sua API):
 *   PUT /library  { entries: LibraryEntry[] }
 *   GET /library  → { entries: LibraryEntry[] }
 */
import { appClient } from '@/src/data/api/client';
import type { LibraryEntry } from '@/src/stores/library';
import type { LibrarySyncApi } from './types';

export const remoteLibraryApi: LibrarySyncApi = {
  push: async (entries) => {
    await appClient.put('/library', { entries });
  },

  pull: async () => {
    const { data } = await appClient.get<{ entries: LibraryEntry[] }>('/library');
    return data.entries;
  },
};
