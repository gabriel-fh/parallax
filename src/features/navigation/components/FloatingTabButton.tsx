import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { palette } from '@/src/shared/theme';
import { FLOATING_BUTTON_SIZE } from '../lib/curvedTabBar';
import type { GradientPair } from '../lib/types';
import { TabBadge } from './TabBadge';

interface FloatingTabButtonProps {
  icon: ReactNode;
  gradient: GradientPair;
  badge?: number;
}

/** Botão circular elevado que destaca a aba ativa acima do recorte da curva. */
export function FloatingTabButton({ icon, gradient, badge }: FloatingTabButtonProps) {
  return (
    <View style={styles.container}>
      <Svg width={FLOATING_BUTTON_SIZE} height={FLOATING_BUTTON_SIZE}>
        <Defs>
          <SvgGradient id="floatingButtonGradient" x1="0%" y1="25%" x2="80%" y2="100%">
            <Stop offset="0%" stopColor={gradient[0]} />
            <Stop offset="100%" stopColor={gradient[1]} />
          </SvgGradient>
        </Defs>
        <Circle
          cx={FLOATING_BUTTON_SIZE / 2}
          cy={FLOATING_BUTTON_SIZE / 2}
          r={FLOATING_BUTTON_SIZE / 2.2}
          fill="url(#floatingButtonGradient)"
          stroke={palette.border}
          strokeWidth={1}
        />
      </Svg>
      <View style={styles.iconOverlay}>{icon}</View>
      {badge !== undefined && <TabBadge count={badge} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.bg,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  iconOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
