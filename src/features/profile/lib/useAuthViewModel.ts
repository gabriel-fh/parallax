import { useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/src/stores/auth';

export type AuthMode = 'signin' | 'signup';

export interface AuthViewModel {
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  name: string;
  setName: (name: string) => void;
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  error: string | null;
  pending: boolean;
  canSubmit: boolean;
  submit: () => Promise<void>;
}

const MIN_PASSWORD = 6;

export function useAuthViewModel(): AuthViewModel {
  const signIn = useAuth((s) => s.signIn);
  const signUp = useAuth((s) => s.signUp);
  const pending = useAuth((s) => s.pending);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const emailValid = /.+@.+\..+/.test(email.trim());
  const canSubmit =
    !pending &&
    emailValid &&
    password.length >= MIN_PASSWORD &&
    (mode === 'signin' || name.trim().length >= 2);

  const submit = async () => {
    if (!canSubmit) return;
    setError(null);
    try {
      if (mode === 'signup') await signUp(name, email, password);
      else await signIn(email, password);
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  return {
    mode,
    setMode: switchMode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    error,
    pending,
    canSubmit,
    submit,
  };
}
