/**
 * Perfil do usuário via React Query (tabela `profiles` + identidades do Auth).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/src/data/queryClient';
import { authService } from '@/src/data/services/authService';
import { profileService, type ProfileUpdate } from '@/src/data/services/profileService';
import { hasSupabase } from '@/src/data/supabase/client';
import { useSession } from '@/src/data/supabase/session';
import type { ProfileRow } from '@/src/data/supabase/types';

export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export function useMyProfile() {
  const session = useSession((s) => s.session);
  const userId = session?.user.id;

  return useQuery({
    queryKey: queryKeys.profile.me(userId ?? 'anon'),
    queryFn: () => profileService.fetchMine(userId!),
    enabled: hasSupabase && !!userId,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const session = useSession((s) => s.session);
  const userId = session?.user.id;
  const key = queryKeys.profile.me(userId ?? 'anon');

  return useMutation({
    mutationFn: (patch: ProfileUpdate) => profileService.update(userId!, patch),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ProfileRow | null>(key);
      if (previous) queryClient.setQueryData<ProfileRow>(key, { ...previous, ...patch });
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context) queryClient.setQueryData(key, context.previous ?? null);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

/**
 * Disponibilidade de username no banco. O chamador debounça o valor
 * (useDebounced) — aqui só validamos a estrutura e consultamos a RPC.
 */
export function useUsernameAvailability(username: string) {
  const structureOk = USERNAME_PATTERN.test(username);

  return useQuery({
    queryKey: queryKeys.profile.usernameAvailable(username),
    queryFn: () => profileService.isUsernameAvailable(username),
    enabled: hasSupabase && structureOk,
    staleTime: 1000 * 30,
    retry: 0,
  });
}

/** Soft delete da conta — marca `deleted_at` e encerra a sessão. Sem optimistic update (destrutivo). */
export function useDeleteAccount() {
  return useMutation({
    mutationFn: async () => {
      await profileService.requestAccountDeletion();
      await authService.signOut();
    },
  });
}

/** Identidades vinculadas (email, google, ...) — tela de Conexões. */
export function useIdentities() {
  const session = useSession((s) => s.session);

  return useQuery({
    queryKey: queryKeys.profile.identities(),
    queryFn: () => authService.getIdentities(),
    enabled: hasSupabase && !!session,
    staleTime: 0,
  });
}
