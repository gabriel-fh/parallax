import { create } from 'zustand';

/**
 * Modal de bloqueio para visitantes: qualquer ação que exija conta
 * (salvar em lista, avaliar, ...) chama `requireAuth()` — se não houver
 * sessão, o modal global (AuthGateModal em app/_layout) é exibido com
 * um call-to-action para a tela de login/cadastro.
 */
interface AuthGateState {
  visible: boolean;
  open: () => void;
  close: () => void;
}

export const useAuthGate = create<AuthGateState>()((set) => ({
  visible: false,
  open: () => set({ visible: true }),
  close: () => set({ visible: false }),
}));
