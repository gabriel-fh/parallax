import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { palette } from '@/src/shared/theme';

/** 0 = vazia · 1 = meia · 2 = cheia */
export type StarFill = 0 | 1 | 2;

interface Props {
  fill: StarFill;
  size?: number;
  /** Toque na metade esquerda (meia estrela). */
  onPressHalf: () => void;
  /** Toque na metade direita (estrela cheia). */
  onPressFull: () => void;
}

/** Estrela interativa com preenchimento parcial e bounce ao ganhar valor. */
export function RatingStar({ fill, size = 44, onPressHalf, onPressFull }: Props) {
  const scale = useSharedValue(1);
  const prevFill = useRef(fill);

  useEffect(() => {
    // só "pula" quando a estrela ganha preenchimento — esvaziar fica estático
    if (fill > prevFill.current) {
      scale.value = withSequence(
        withSpring(1.35, { damping: 9, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 }),
      );
    }
    prevFill.current = fill;
  }, [fill, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, animatedStyle]}>
      <AntDesign name="star" size={size} color={palette.cardRaised} />
      <View
        style={[
          styles.fillClip,
          { width: fill === 2 ? '100%' : fill === 1 ? '50%' : '0%' },
        ]}
        pointerEvents="none"
      >
        <AntDesign name="star" size={size} color={palette.star} />
      </View>

      <Pressable
        style={[styles.half, { left: 0 }]}
        onPress={onPressHalf}
        accessibilityRole="button"
        accessibilityLabel="Meia estrela"
      />
      <Pressable
        style={[styles.half, { right: 0 }]}
        onPress={onPressFull}
        accessibilityRole="button"
        accessibilityLabel="Estrela cheia"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fillClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  half: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '50%',
  },
});
