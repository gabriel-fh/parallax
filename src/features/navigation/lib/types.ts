import type { ReactNode } from 'react';

export interface Tab {
  id: string;
  title: string;
  icon: ReactNode;
  badge?: number;
}

export type GradientPair = [string, string];

export interface CurvedBottomTabsProps {
  tabs: Tab[];
  currentIndex: number;
  onPress: (index: number, tab: Tab) => void;
  /** Cores do gradiente da barra e do botão flutuante (usa o tema por padrão). */
  gradient?: readonly string[];
  /** Oculta a barra enquanto o teclado está aberto. */
  hideWhenKeyboardShown?: boolean;
}
