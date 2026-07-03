import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm, type Control } from 'react-hook-form';

import { queryKeys } from '@/src/data/queryClient';
import { useIdentities } from '@/src/data/queries/profile';
import { authService } from '@/src/data/services';
import { toast } from '@/src/stores/toast';
import { addPasswordSchema, type AddPasswordValues } from './authSchemas';

export interface ConnectionsViewModel {
  loading: boolean;
  error: string | null;

  /** Conta Google vinculada? */
  hasGoogle: boolean;
  /** Login por e-mail/senha configurado? */
  hasEmailLogin: boolean;
  email: string | null;

  linkGoogle: () => void;
  linkingGoogle: boolean;

  /** Formulário "adicionar/alterar senha". */
  passwordControl: Control<AddPasswordValues>;
  submitPassword: () => void;
  savingPassword: boolean;
}

export function useConnectionsViewModel(): ConnectionsViewModel {
  const queryClient = useQueryClient();
  const identities = useIdentities();
  const [error, setError] = useState<string | null>(null);

  const list = identities.data ?? [];
  const hasGoogle = list.some((i) => i.provider === 'google');
  const hasEmailLogin = list.some((i) => i.provider === 'email');
  const email =
    (list.find((i) => i.identity_data?.email)?.identity_data?.email as string | undefined) ??
    null;

  const linkGoogleMutation = useMutation({
    mutationFn: () => authService.linkGoogle(),
    onSuccess: (linked) => {
      if (linked) toast('Conta Google vinculada', 'link');
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.identities() });
    },
    onError: (e) => setError(e instanceof Error ? e.message : 'Não foi possível vincular.'),
  });

  const passwordForm = useForm<AddPasswordValues>({
    resolver: zodResolver(addPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const passwordMutation = useMutation({
    mutationFn: (values: AddPasswordValues) => authService.addPassword(values.password),
    onSuccess: () => {
      passwordForm.reset();
      toast('Senha definida — login por e-mail liberado', 'key');
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.identities() });
    },
    onError: (e) => setError(e instanceof Error ? e.message : 'Não foi possível salvar.'),
  });

  const submitPassword = passwordForm.handleSubmit((values) => {
    setError(null);
    passwordMutation.mutate(values);
  });

  return {
    loading: identities.isPending,
    error,
    hasGoogle,
    hasEmailLogin,
    email,
    linkGoogle: () => {
      setError(null);
      linkGoogleMutation.mutate();
    },
    linkingGoogle: linkGoogleMutation.isPending,
    passwordControl: passwordForm.control,
    submitPassword: () => void submitPassword(),
    savingPassword: passwordMutation.isPending,
  };
}
