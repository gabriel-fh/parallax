/**
 * Camada única de persistência local (chave-valor).
 *
 * TODO o acesso a storage do app passa por aqui — stores (zustand/persist),
 * hooks e serviços. Para migrar para MMKV (ou outro engine) no futuro,
 * substitua apenas a implementação de `appStorage` neste arquivo:
 *
 *   const mmkv = new MMKV();
 *   export const appStorage: AppStorage = {
 *     getItem: (k) => mmkv.getString(k) ?? null,
 *     setItem: (k, v) => mmkv.set(k, v),
 *     removeItem: (k) => mmkv.delete(k),
 *   };
 *
 * Nenhum outro arquivo precisa mudar.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

/** Contrato mínimo — compatível com `createJSONStorage` do zustand. */
export interface AppStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

export const appStorage: AppStorage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

/** Helpers tipados para uso fora de componentes (serviços, bootstrap). */
export async function storageGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await appStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  await appStorage.setItem(key, JSON.stringify(value));
}

export async function storageRemove(key: string): Promise<void> {
  await appStorage.removeItem(key);
}

/**
 * Hook para ler/gravar um valor persistido em componentes/VMs.
 * `value` é `undefined` enquanto hidrata, `null` quando não existe.
 */
export function useStorage<T>(
  key: string,
): [T | null | undefined, (value: T | null) => Promise<void>] {
  const [value, setValue] = useState<T | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    storageGet<T>(key).then((v) => {
      if (alive) setValue(v);
    });
    return () => {
      alive = false;
    };
  }, [key]);

  const write = useCallback(
    async (next: T | null) => {
      setValue(next);
      if (next === null) await storageRemove(key);
      else await storageSet(key, next);
    },
    [key],
  );

  return [value, write];
}
