import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { FLOAT_SPRING, FLOATING_OFFSET, VIEWPORT_HEIGHT } from '../lib/curvedTabBar';
import type { GradientPair, Tab } from '../lib/types';
import { FloatingTabButton } from './FloatingTabButton';
import { TabBadge } from './TabBadge';

interface CurvedTabItemProps {
  tab: Tab;
  isActive: boolean;
  gradient: GradientPair;
  onPress: () => void;
}

/** Uma aba da barra: flutua acima do recorte quando ativa, ícone + label quando inativa. */
export function CurvedTabItem({ tab, isActive, gradient, onPress }: CurvedTabItemProps) {
  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [{ translateY: withSpring(isActive ? -FLOATING_OFFSET : 0, FLOAT_SPRING) }],
    }),
    [isActive],
  );

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <Pressable onPress={onPress} style={styles.touchable}>
        {isActive ? (
          <FloatingTabButton icon={tab.icon} gradient={gradient} badge={tab.badge} />
        ) : (
          <>
            <View style={styles.iconWrapper}>
              {tab.icon}
              {tab.badge !== undefined && <TabBadge count={tab.badge} />}
            </View>
            <Text style={styles.label}>{tab.title}</Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, zIndex: 30 },
  touchable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Platform.OS === 'ios' ? VIEWPORT_HEIGHT * 0.98 : 0,
  },
  iconWrapper: { position: 'relative' },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: palette.textMuted,
    marginTop: 6,
  },
});
