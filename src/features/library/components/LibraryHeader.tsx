import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Text } from '@/src/shared/ui';
import { spacing } from '@/src/shared/theme';

interface Props {
  /** Total de títulos salvos — vira o subtítulo quando > 0. */
  totalCount: number;
}

export function LibraryHeader({ totalCount }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.wrap, { paddingTop: insets.top + 14 }]}
    >
      <Text variant="h1">Biblioteca</Text>
      <Text variant="small" style={{ marginTop: 4 }}>
        {totalCount > 0
          ? `${totalCount} ${totalCount === 1 ? 'título salvo' : 'títulos salvos'} na sua coleção`
          : 'Sua coleção pessoal'}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.screen },
});
