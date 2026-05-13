import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { usePreferences, type MediaKindFilter } from '@/src/stores/preferences';

const OPTIONS: { value: MediaKindFilter; label: string }[] = [
  { value: 'all', label: 'Tudo' },
  { value: 'movie', label: 'Filmes' },
  { value: 'tv', label: 'Séries' },
];

const OPTION_WIDTH = 92;
const OPTION_HEIGHT = 30;

export function MediaKindToggle() {
  const mediaKind = usePreferences((s) => s.mediaKind);
  const setMediaKind = usePreferences((s) => s.setMediaKind);

  const activeIndex = useMemo(
    () => OPTIONS.findIndex((o) => o.value === mediaKind),
    [mediaKind],
  );

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(activeIndex * OPTION_WIDTH, {
          duration: 260,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        }),
      },
    ],
  }));

  return (
    <View style={styles.wrapper}>
      <View style={styles.track}>
        <Animated.View style={[styles.indicator, indicatorStyle]} />
        {OPTIONS.map((opt) => {
          const active = opt.value === mediaKind;
          return (
            <Pressable
              key={opt.value}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setMediaKind(opt.value);
              }}
              style={styles.option}
            >
              <Text
                variant="caption"
                style={{
                  color: active ? palette.bg : palette.textSecondary,
                  fontFamily: fonts.bodyMedium,
                  fontSize: 13,
                }}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20 },
  track: {
    flexDirection: 'row',
    backgroundColor: palette.card,
    borderRadius: radii.pill,
    padding: 4,
    alignSelf: 'flex-start',
    position: 'relative',
    borderWidth: 1,
    borderColor: palette.border,
  },
  indicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: OPTION_WIDTH,
    height: OPTION_HEIGHT,
    backgroundColor: palette.text,
    borderRadius: radii.pill,
  },
  option: {
    width: OPTION_WIDTH,
    height: OPTION_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
