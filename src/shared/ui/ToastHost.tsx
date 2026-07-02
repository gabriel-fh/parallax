import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radii, spacing } from '@/src/shared/theme';
import { useToast } from '@/src/stores/toast';
import { Text } from './Text';

/** Altura da tab bar flutuante + respiro — o toast surge logo acima dela. */
const TAB_BAR_CLEARANCE = 92;

/** Renderiza o toast global — montado uma única vez no layout raiz. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const current = useToast((s) => s.current);
  const dismiss = useToast((s) => s.dismiss);

  if (!current) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, { bottom: insets.bottom + TAB_BAR_CLEARANCE }]}
    >
      <Animated.View
        key={current.id}
        entering={FadeInDown.springify().damping(18).stiffness(220)}
        exiting={FadeOutDown.duration(180)}
      >
        <Pressable onPress={() => dismiss(current.id)} style={styles.toast}>
          {current.icon ? (
            <Feather name={current.icon} size={14} color={palette.bg} />
          ) : null}
          <Text variant="caption" style={{ color: palette.bg }} numberOfLines={2}>
            {current.message}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    maxWidth: '86%',
    backgroundColor: palette.text,
    paddingHorizontal: spacing.row + 2,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
});
