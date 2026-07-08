import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useForm, type Control } from 'react-hook-form';

import { useMyProfile, useUpdateProfile, useUsernameAvailability } from '@/src/data/queries/profile';
import { authService, type ProfileUpdate } from '@/src/data/services';
import { useDebouncedValue } from '@/src/shared/lib/useDebounced';
import { useAuth } from '@/src/stores/auth';
import { toast } from '@/src/stores/toast';
import { editProfileSchema, USERNAME_REGEX, type EditProfileValues } from './authSchemas';

export type UsernameStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken';

export interface EditProfileViewModel {
  loading: boolean;
  control: Control<EditProfileValues>;
  usernameStatus: UsernameStatus;
  error: string | null;
  saving: boolean;
  submit: () => void;
}

const USERNAME_DEBOUNCE_MS = 500;

function friendlyError(e: unknown): string {
  const message = e instanceof Error ? e.message : '';
  if (/already registered|already exists/i.test(message)) return 'Este e-mail já está em uso.';
  if (/rate limit/i.test(message)) return 'Muitas tentativas — aguarde um instante.';
  if (/network/i.test(message)) return 'Sem conexão. Verifique sua internet.';
  return message || 'Não foi possível salvar as alterações.';
}

/** Configurações → Editar perfil: nome, username e e-mail. */
export function useEditProfileViewModel(): EditProfileViewModel {
  const user = useAuth((s) => s.user);
  const refreshProfile = useAuth((s) => s.refreshProfile);
  const myProfile = useMyProfile();
  const updateProfile = useUpdateProfile();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: { display_name: '', username: '', email: '' },
    mode: 'onTouched',
  });

  // Preenche o formulário assim que o profile/sessão carregam.
  useEffect(() => {
    if (!myProfile.data || !user) return;
    form.reset({
      display_name: myProfile.data.display_name,
      username: myProfile.data.username ?? '',
      email: user.email,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myProfile.data, user]);

  // -- Username: estrutura via Zod + disponibilidade no banco (debounced) ----
  const usernameValue = (form.watch('username') ?? '').trim().toLowerCase();
  const debouncedUsername = useDebouncedValue(usernameValue, USERNAME_DEBOUNCE_MS);
  const structureOk = USERNAME_REGEX.test(usernameValue);
  const availability = useUsernameAvailability(structureOk ? debouncedUsername : '');

  let usernameStatus: UsernameStatus = 'idle';
  if (usernameValue.length > 0) {
    if (!structureOk) usernameStatus = 'invalid';
    else if (debouncedUsername !== usernameValue || availability.isFetching)
      usernameStatus = 'checking';
    else if (availability.data === true) usernameStatus = 'available';
    else if (availability.data === false) usernameStatus = 'taken';
    else usernameStatus = 'checking';
  }

  const emailMutation = useMutation({
    mutationFn: (email: string) => authService.updateEmail(email),
  });

  const submit = form.handleSubmit(async (values) => {
    if (usernameStatus === 'taken') return;
    setError(null);
    try {
      const patch: ProfileUpdate = {};
      if (values.display_name !== myProfile.data?.display_name) {
        patch.display_name = values.display_name;
      }
      if (values.username !== (myProfile.data?.username ?? '')) {
        patch.username = values.username;
      }
      if (Object.keys(patch).length > 0) {
        await updateProfile.mutateAsync(patch);
      }
      if (values.email !== user?.email) {
        await emailMutation.mutateAsync(values.email);
      }
      await refreshProfile();
      toast('Perfil atualizado', 'user');
      router.back();
    } catch (e) {
      setError(friendlyError(e));
    }
  });

  return {
    loading: myProfile.isPending,
    control: form.control,
    usernameStatus,
    error,
    saving: updateProfile.isPending || emailMutation.isPending,
    submit: () => void submit(),
  };
}
