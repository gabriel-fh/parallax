import { zodResolver } from '@hookform/resolvers/zod';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm, type Control } from 'react-hook-form';

import { useUsernameAvailability } from '@/src/data/queries/profile';
import { authService, profileService } from '@/src/data/services';
import { createSessionFromUrl } from '@/src/data/services/authService';
import { getSessionUserId } from '@/src/data/supabase/session';
import { useDebouncedValue } from '@/src/shared/lib/useDebounced';
import { useAuth } from '@/src/stores/auth';
import { toast } from '@/src/stores/toast';
import {
  signInSchema,
  signUpSchema,
  usernameSchema,
  USERNAME_REGEX,
  type SignInValues,
  type SignUpValues,
  type UsernameValues,
} from './authSchemas';

export type AuthStep = 'signin' | 'signup' | 'username';

export type UsernameStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken';

export interface AuthViewModel {
  step: AuthStep;
  setStep: (step: AuthStep) => void;
  error: string | null;
  pending: boolean;

  signInControl: Control<SignInValues>;
  submitSignIn: () => void;

  signUpControl: Control<SignUpValues>;
  submitSignUp: () => void;

  usernameControl: Control<UsernameValues>;
  usernameStatus: UsernameStatus;
  canSubmitUsername: boolean;
  submitUsername: () => void;

  signInWithGoogle: () => Promise<void>;
}

function friendlyAuthError(e: unknown): string {
  const message = e instanceof Error ? e.message : '';
  if (/invalid login credentials/i.test(message)) return 'E-mail ou senha incorretos.';
  if (/already registered/i.test(message)) return 'Este e-mail já possui uma conta.';
  if (/rate limit/i.test(message)) return 'Muitas tentativas — aguarde um instante.';
  if (/network/i.test(message)) return 'Sem conexão. Verifique sua internet.';
  return message || 'Algo deu errado. Tente novamente.';
}

const USERNAME_DEBOUNCE_MS = 500;

export function useAuthViewModel(): AuthViewModel {
  const refreshProfile = useAuth((s) => s.refreshProfile);

  const [step, setStepState] = useState<AuthStep>('signin');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const usernameForm = useForm<UsernameValues>({
    resolver: zodResolver(usernameSchema),
    defaultValues: { username: '' },
    // Disponibilidade é checada a cada tecla (com debounce na query)
    mode: 'onChange',
  });

  // -- Username: estrutura via Zod + disponibilidade no banco (debounced) ----
  const usernameValue = (usernameForm.watch('username') ?? '').trim().toLowerCase();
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

  // "Continuar" só libera com o Zod aprovando E o banco confirmando
  const canSubmitUsername = usernameStatus === 'available' && !pending;

  const setStep = useCallback((next: AuthStep) => {
    setStepState(next);
    setError(null);
  }, []);

  /** Após autenticar: sem username → passo de username (com sugestão). */
  const continueAfterAuth = useCallback(
    async (suggestionBase: string) => {
      await refreshProfile();
      const { profile } = useAuth.getState();
      if (profile && !profile.username) {
        const suggestion = await profileService
          .suggestUsername(suggestionBase)
          .catch(() => '');
        usernameForm.reset({ username: suggestion });
        setStepState('username');
        return;
      }
      router.back();
    },
    [refreshProfile, usernameForm],
  );

  const submitSignIn = signInForm.handleSubmit(async (values) => {
    setError(null);
    setPending(true);
    try {
      await authService.signInWithEmail(values.email, values.password);
      await continueAfterAuth(values.email.split('@')[0]);
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setPending(false);
    }
  });

  const submitSignUp = signUpForm.handleSubmit(async (values) => {
    setError(null);
    setPending(true);
    try {
      const result = await authService.signUpWithEmail(
        values.name,
        values.email,
        values.password,
      );
      if (result.needsEmailConfirmation) {
        toast('Confira seu e-mail para confirmar a conta', 'mail');
        setStepState('signin');
        return;
      }
      await continueAfterAuth(values.name);
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setPending(false);
    }
  });

  const submitUsername = usernameForm.handleSubmit(async (values) => {
    if (!canSubmitUsername) return;
    const userId = getSessionUserId();
    if (!userId) return;
    setError(null);
    setPending(true);
    try {
      await profileService.update(userId, { username: values.username });
      await refreshProfile();
      toast(`Bem-vindo, @${values.username}`, 'user');
      router.back();
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setPending(false);
    }
  });

  // Fallback do OAuth: se o browser não for interceptado e o deep link
  // abrir o app direto (parallax://auth#tokens ou ?code=...), completa a
  // sessão por aqui.
  const incomingUrl = Linking.useURL();
  const handledUrlRef = useRef<string | null>(null);
  useEffect(() => {
    if (!incomingUrl || handledUrlRef.current === incomingUrl) return;
    if (!/access_token=|[?&#]code=/.test(incomingUrl)) return;
    handledUrlRef.current = incomingUrl;
    setPending(true);
    createSessionFromUrl(incomingUrl)
      .then((session) => {
        if (!session) return;
        const base =
          (session.user.user_metadata?.name as string) ?? session.user.email ?? 'cinefilo';
        return continueAfterAuth(base);
      })
      .catch((e) => setError(friendlyAuthError(e)))
      .finally(() => setPending(false));
  }, [incomingUrl, continueAfterAuth]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setPending(true);
    try {
      const session = await authService.signInWithGoogle();
      // Usuário fechou o browser sem concluir — não é erro
      if (!session) return;
      const base =
        (session.user.user_metadata?.name as string) ?? session.user.email ?? 'cinefilo';
      await continueAfterAuth(base);
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setPending(false);
    }
  }, [continueAfterAuth]);

  return {
    step,
    setStep,
    error,
    pending,
    signInControl: signInForm.control,
    submitSignIn: () => void submitSignIn(),
    signUpControl: signUpForm.control,
    submitSignUp: () => void submitSignUp(),
    usernameControl: usernameForm.control,
    usernameStatus,
    canSubmitUsername,
    submitUsername: () => void submitUsername(),
    signInWithGoogle,
  };
}
