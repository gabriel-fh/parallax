import { create } from 'zustand';
import type { Feather } from '@expo/vector-icons';

export interface Toast {
  id: number;
  message: string;
  icon?: keyof typeof Feather.glyphMap;
}

interface ToastState {
  current: Toast | null;
  show: (message: string, icon?: Toast['icon']) => void;
  dismiss: (id: number) => void;
}

const DURATION_MS = 2_200;

let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Mensagens curtas de confirmação ("Adicionado aos favoritos", …). */
export const useToast = create<ToastState>((set, get) => ({
  current: null,

  show: (message, icon) => {
    const id = nextId++;
    set({ current: { id, message, icon } });
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (get().current?.id === id) set({ current: null });
    }, DURATION_MS);
  },

  dismiss: (id) => {
    if (get().current?.id === id) set({ current: null });
  },
}));

/** Atalho para uso fora de componentes. */
export const toast = (message: string, icon?: Toast['icon']) =>
  useToast.getState().show(message, icon);
