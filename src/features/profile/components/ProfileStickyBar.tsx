import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { ProfileAvatar } from './ProfileAvatar';
import { PROFILE_HERO_H } from './ProfileHero';

const STICKY_CONTENT_H = 52;
const FADE_START = PROFILE_HERO_H * 0.5;
const FADE_END = PROFILE_HERO_H * 0.84;

interface Props {
  scrollY: SharedValue<number>;
  name: string;
  avatarUri: string | null;
  backdropUrl: string | null;
  /** Elemento fixo à direita (ex.: engrenagem de editar perfil). */
  right?: React.ReactNode;
}

/**
 * Header fixo do perfil — surge no scroll com o backdrop do usuário de
 * fundo e a identidade (foto + nome), como na tela de filme.
 */
export function ProfileStickyBar({ scrollY, name, avatarUri, backdropUrl, right }: Props) {
  const insets = useSafeAreaInsets();

  const bgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [FADE_START, FADE_END], [0, 1], Extrapolation.CLAMP),
  }));

  const identityStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [FADE_START + 24, FADE_END],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [FADE_START, FADE_END],
          [10, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View
      style={[styles.bar, { height: STICKY_CONTENT_H + insets.top, paddingTop: insets.top }]}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }, bgStyle]}
        pointerEvents="none"
      >
        {backdropUrl ? (
          <Image
            source={{ uri: backdropUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        ) : null}
        <LinearGradient
          colors={['rgba(10,10,11,0.62)', 'rgba(10,10,11,0.90)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.border} />
      </Animated.View>

      <View style={styles.row} pointerEvents="box-none">
        <Animated.View style={[styles.identity, identityStyle]} pointerEvents="none">
          <ProfileAvatar
            uri={avatarUri}
            name={name}
            size={42}
            borderWidth={StyleSheet.hairlineWidth}
          />
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
        </Animated.View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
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
    gap: 12,
    paddingHorizontal: 16,
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  name: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.text,
    letterSpacing: -0.3,
  },
});
