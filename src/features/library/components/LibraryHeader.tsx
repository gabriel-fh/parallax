import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Text } from '@/src/shared/ui';
import { spacing } from '@/src/shared/theme';

export function LibraryHeader() {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.wrap, { paddingTop: insets.top + 14 }]}
    >
      <Text variant="h1">Biblioteca</Text>
      <Text variant="small" style={{ marginTop: 4 }}>
        Sua coleção pessoal
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.screen },
});
