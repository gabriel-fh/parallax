import { Dimensions, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { palette, spacing } from '@/src/shared/theme';
import { IconButton } from '@/src/shared/ui';

const { width: WIDTH } = Dimensions.get('window');

/* Espelha exatamente o hero do ParallaxDetailLayout (tela de filme):
   mesma altura, mesma imagem w780, mesmo gradiente e mesmo parallax. */
export const PROFILE_HERO_H = Math.round(WIDTH * 0.62);
const PARALLAX_FACTOR = 0.28;
const PAR_EXTRA = Math.ceil(PROFILE_HERO_H * PARALLAX_FACTOR);

const GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.35)',
  'rgba(10,10,11,0)',
  'rgba(10,10,11,0.88)',
  palette.bg,
];
const LOCATIONS: [number, number, number, number] = [0, 0.35, 0.88, 1];

interface Props {
  scrollY: SharedValue<number>;
  backdropUrl: string | null;
  /** Presente apenas com sessão — abre o seletor de capa (BackdropPickerScreen). */
  onEditPress?: () => void;
}

/** Capa do perfil — backdrop escolhido pelo usuário com parallax no scroll. */
export function ProfileHero({ scrollY, backdropUrl, onEditPress }: Props) {
  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, PROFILE_HERO_H],
          [0, PAR_EXTRA],
          Extrapolation.CLAMP,
        ),
      },
      {
        scale: interpolate(scrollY.value, [-160, 0], [1.14, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <View style={[styles.outer, { height: PROFILE_HERO_H }]}>
      <Animated.View
        style={[
          styles.parallaxWrap,
          { top: -PAR_EXTRA, height: PROFILE_HERO_H + PAR_EXTRA * 2 },
          parallaxStyle,
        ]}
      >
        {backdropUrl ? (
          <Image
            source={{ uri: backdropUrl }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View style={[styles.image, styles.fallback]}>
            <Feather name="image" size={40} color={palette.textFaint} />
          </View>
        )}
      </Animated.View>

      <LinearGradient
        colors={GRADIENT}
        locations={LOCATIONS}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {onEditPress ? (
        <IconButton
          icon="edit-2"
          variant="translucent"
          onPress={onEditPress}
          style={styles.editBtn}
          accessibilityLabel="Trocar capa"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { overflow: 'hidden' },
  parallaxWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  image: { width: '100%', height: '100%' },
  fallback: {
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    position: 'absolute',
    right: spacing.screen,
    bottom: spacing.row,
  },
});
