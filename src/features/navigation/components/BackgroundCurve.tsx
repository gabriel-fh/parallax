import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { SCREEN_WIDTH } from '../lib/curvedTabBar';
import type { GradientPair } from '../lib/types';

interface BackgroundCurveProps {
  position: SharedValue<number>;
  gradient: GradientPair;
  height: number;
}

// Geometria do recorte, escalada a partir do design de referência (viewBox 394 x 86).
const ORIG_WIDTH = 394;
const ORIG_HEIGHT = 86;

/**
 * Fundo da barra: um SVG de 3 telas de largura com o recorte côncavo no centro.
 * O `position` desloca o SVG horizontalmente para alinhar o recorte à aba ativa.
 */
export function BackgroundCurve({ position, gradient, height }: BackgroundCurveProps) {
  const totalWidth = SCREEN_WIDTH * 3;
  const centerOffset = SCREEN_WIDTH;

  const curveWidth = SCREEN_WIDTH;
  const leftEdge = (133 / ORIG_WIDTH) * curveWidth;
  const rightEdge = (258 / ORIG_WIDTH) * curveWidth;
  const center = (197 / ORIG_WIDTH) * curveWidth;
  const notchHeight = (43.5 / ORIG_HEIGHT) * height;
  const leftControl1 = (159.724 / ORIG_WIDTH) * curveWidth;
  const leftControl2 = (172.684 / ORIG_WIDTH) * curveWidth;
  const rightControl1 = (220.932 / ORIG_WIDTH) * curveWidth;
  const rightControl2 = (235.992 / ORIG_WIDTH) * curveWidth;

  const path = `
    M0 0
    L${centerOffset} 0
    C${centerOffset} 0 ${centerOffset + leftEdge * 0.8} 0 ${centerOffset + leftEdge} 0
    C${centerOffset + leftControl1} 0 ${centerOffset + leftControl2} ${notchHeight} ${
      centerOffset + center
    } ${notchHeight}
    C${centerOffset + rightControl1} ${notchHeight * 0.99} ${
      centerOffset + rightControl2
    } 0 ${centerOffset + rightEdge} 0
    C${centerOffset + rightEdge + (curveWidth - rightEdge) * 0.1} 0 ${
      centerOffset + curveWidth
    } 0 ${centerOffset + curveWidth} 0
    L${totalWidth} 0
    V${height}
    H0
    V0
    Z
  `;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
  }));

  return (
    <View style={styles.clip}>
      <Animated.View style={animatedStyle}>
        <Svg
          width={totalWidth}
          height={height}
          preserveAspectRatio="none"
          viewBox={`0 0 ${totalWidth} ${height}`}
          fill="none"
        >
          <Path d={path} fill="url(#curveGradient)" />
          <Defs>
            <SvgGradient
              id="curveGradient"
              x1={0}
              y1={height * 0.8}
              x2={totalWidth}
              y2={height * 0.8}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset={0.0576923} stopColor={gradient[0]} />
              <Stop offset={0.903846} stopColor={gradient[1]} />
            </SvgGradient>
          </Defs>
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden', width: SCREEN_WIDTH },
});
