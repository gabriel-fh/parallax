/**
 * Ponto único de acesso aos serviços do backend próprio.
 *
 * Enquanto EXPO_PUBLIC_APP_API_URL não estiver definida, os mocks locais
 * respondem; ao configurá-la, as implementações remotas (appClient) assumem
 * sem nenhuma mudança nas telas/stores.
 */
import { hasAppApi } from '@/src/data/api/client';
import { localAuthApi } from './authApi.local';
import { remoteAuthApi } from './authApi.remote';
import { localLibraryApi } from './libraryApi.local';
import { remoteLibraryApi } from './libraryApi.remote';

export const authApi = hasAppApi ? remoteAuthApi : localAuthApi;
export const libraryApi = hasAppApi ? remoteLibraryApi : localLibraryApi;

export type { AppUser, AuthApi, AuthSession, LibrarySyncApi } from './types';
