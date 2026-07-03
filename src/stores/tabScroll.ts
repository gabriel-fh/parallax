import { useEffect, useRef } from 'react';
import { create } from 'zustand';

/** Mesmos identificadores usados em `tabBarItemVariant` no layout das tabs. */
export type TabKey = 'home' | 'search' | 'collection' | 'profile';

interface TabScrollState {
  /** Contadores incrementados a cada re-toque na aba já ativa. */
  pulses: Record<TabKey, number>;
  requestScrollToTop: (tab: TabKey) => void;
}

export const useTabScroll = create<TabScrollState>()((set) => ({
  pulses: { home: 0, search: 0, collection: 0, profile: 0 },
  requestScrollToTop: (tab) =>
    set((s) => ({ pulses: { ...s.pulses, [tab]: s.pulses[tab] + 1 } })),
}));

/**
 * Executa `onScrollToTop` sempre que o usuário re-toca o ícone da aba ativa.
 * As telas principais usam para rolar o conteúdo de volta ao topo.
 */
export function useTabScrollToTop(tab: TabKey, onScrollToTop: () => void) {
  const pulse = useTabScroll((s) => s.pulses[tab]);
  const handlerRef = useRef(onScrollToTop);
  handlerRef.current = onScrollToTop;
  const lastPulse = useRef(pulse);

  useEffect(() => {
    if (pulse === lastPulse.current) return;
    lastPulse.current = pulse;
    handlerRef.current();
  }, [pulse]);
}
