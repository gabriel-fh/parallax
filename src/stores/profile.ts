import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appStorage } from '@/src/shared/lib/storage';

export interface ProfileBackdrop {
  /** backdrop_path da TMDB. */
  path: string;
  /** Título de origem (ex.: "Interestelar") — exibido como crédito da capa. */
  title: string;
}

interface ProfileState {
  /** Foto de perfil escolhida do aparelho (uri local persistida). */
  avatarUri: string | null;
  setAvatarUri: (uri: string | null) => void;

  /** Capa do perfil — backdrop de qualquer filme/série escolhido pelo usuário. */
  backdrop: ProfileBackdrop | null;
  setBackdrop: (backdrop: ProfileBackdrop | null) => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      avatarUri: null,
      setAvatarUri: (avatarUri) => set({ avatarUri }),

      backdrop: null,
      setBackdrop: (backdrop) => set({ backdrop }),
    }),
    {
      name: 'parallax:profile',
      version: 1,
      storage: createJSONStorage(() => appStorage),
    },
  ),
);
