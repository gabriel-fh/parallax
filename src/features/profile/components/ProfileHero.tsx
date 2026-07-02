import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

const { width: WIDTH } = Dimensions.get('window');
export const PROFILE_HERO_H = Math.round(WIDTH * 0.78);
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
  /** Título de origem da capa (crédito discreto). */
  backdropCredit?: string;
  onChangeCover: () => void;
}

/** Capa do perfil — backdrop escolhido pelo usuário com parallax no scroll. */
export function ProfileHero({ scrollY, backdropUrl, backdropCredit, onChangeCover }: Props) {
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
            transition={300}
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

      <View style={styles.coverActions} pointerEvents="box-none">
        {backdropCredit ? (
          <Text variant="monoSmall" style={styles.credit} numberOfLines={1}>
            {backdropCredit}
          </Text>
        ) : (
          <View />
        )}
        <Pressable
          onPress={onChangeCover}
          accessibilityRole="button"
          accessibilityLabel="Trocar capa"
          style={({ pressed }) => [styles.coverBtn, pressed && { opacity: 0.7 }]}
        >
          <Feather name="image" size={13} color={palette.text} />
          <Text variant="caption" style={{ color: palette.text, fontSize: 11 }}>
            {backdropUrl ? 'Trocar capa' : 'Escolher capa'}
          </Text>
        </Pressable>
      </View>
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
  coverActions: {
    position: 'absolute',
    bottom: 96,
    left: spacing.screen,
    right: spacing.screen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.row,
  },
  credit: {
    flex: 1,
    color: palette.textMuted,
  },
  coverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.row,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.scrimSolid,
  },
});
