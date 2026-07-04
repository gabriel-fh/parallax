import { Dimensions } from 'react-native';
import type { WithSpringConfig } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

/** Unidades relativas à viewport (equivalentes a 1vw / 1vh). */
export const VIEWPORT_WIDTH = width / 100;
export const VIEWPORT_HEIGHT = height / 100;

export const SCREEN_WIDTH = Math.ceil(VIEWPORT_WIDTH * 100);

/** Altura total da barra (9vh). */
export const BAR_HEIGHT = Math.ceil(VIEWPORT_HEIGHT * 9);
/** Diâmetro do botão flutuante da aba ativa (6vh). */
export const FLOATING_BUTTON_SIZE = VIEWPORT_HEIGHT * 6;
/** Quanto a aba ativa sobe acima do recorte da curva (4.2vh). */
export const FLOATING_OFFSET = VIEWPORT_HEIGHT * 4.2;

export const CURVE_SPRING: WithSpringConfig = { damping: 12, stiffness: 120, mass: 0.5 };
export const FLOAT_SPRING: WithSpringConfig = { damping: 10, stiffness: 100, mass: 0.5 };

/**
 * translateX que centraliza o recorte da curva sob a aba `index`.
 * O recorte fica a 1.5 * SCREEN_WIDTH dentro do SVG de 3 telas de largura.
 */
export function calculateTabPosition(index: number, tabCount: number): number {
  const tabWidth = SCREEN_WIDTH / tabCount;
  return tabWidth * (index + 0.5) - SCREEN_WIDTH * 1.5;
}

/** Normaliza o gradiente para exatamente duas cores (primeira → última). */
export function processGradient(gradient: readonly string[]): [string, string] {
  const first = gradient[0];
  return [first, gradient[gradient.length - 1] ?? first];
}
