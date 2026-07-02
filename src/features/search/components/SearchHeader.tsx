import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Text } from '@/src/shared/ui';

interface Props {
  title?: string;
}

export function SearchHeader({ title = 'Buscar' }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.header, { paddingTop: insets.top + 14 }]}
    >
      <Text variant="h1">{title}</Text>
      <Text variant="small" style={{ marginTop: 4 }}>
        Filmes, séries, pessoas e coleções
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20 },
});
