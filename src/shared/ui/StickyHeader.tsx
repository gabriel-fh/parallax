import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '@/src/shared/theme';
import { BackButton } from './BackButton';
import { Text } from './Text';

export const STICKY_HEADER_CONTENT_H = 52;

interface Props {
  /** Posição do scroll da tela (shared value alimentado pelo scrollHandler). */
  scrollY: SharedValue<number>;
  title: string;
  /** Exibe o botão de voltar (telas empilhadas). */
  back?: boolean;
  /** Elemento fixo à direita (ex.: botão de filtros). */
  right?: React.ReactNode;
  /** Substitui o título por conteúdo custom (ex.: avatar + nome no perfil). */
  children?: React.ReactNode;
  fadeStart?: number;
  fadeEnd?: number;
}

/**
 * Header fixo padrão do app: fundo e título surgem conforme o scroll,
 * como na Home, Busca e telas de detalhe.
 */
export function StickyHeader({
  scrollY,
  title,
  back,
  right,
  children,
  fadeStart = 44,
  fadeEnd = 88,
}: Props) {
  const insets = useSafeAreaInsets();

  const bgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [fadeStart, fadeEnd], [0, 1], Extrapolation.CLAMP),
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [fadeStart + 12, fadeEnd],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [fadeStart, fadeEnd],
          [8, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View
      style={[
        styles.header,
        { height: STICKY_HEADER_CONTENT_H + insets.top, paddingTop: insets.top },
      ]}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }, bgStyle]}
        pointerEvents="none"
      >
        <View style={styles.border} />
      </Animated.View>

      <View style={styles.row}>
        {back ? <BackButton variant="translucent" /> : null}
        <Animated.View style={[styles.titleBox, titleStyle]} pointerEvents="none">
          {children ?? (
            <Text numberOfLines={1} style={styles.title}>
              {title}
            </Text>
          )}
        </Animated.View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  border: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  titleBox: { flex: 1 },
  title: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.text,
    letterSpacing: -0.3,
  },
});
