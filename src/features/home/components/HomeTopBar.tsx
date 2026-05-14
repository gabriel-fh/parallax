import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { IconButton, Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { getGreeting } from '../lib/greeting';

export function HomeTopBar() {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.bar, { paddingTop: insets.top + 12 }]}
    >
      <View>
        <Text variant="small">{getGreeting()}</Text>
        <Text variant="h1" style={{ marginTop: 2 }}>
          O que vamos ver?
        </Text>
      </View>
      <IconButton
        icon="search"
        onPress={() => router.push(routes.explore)}
        accessibilityLabel="Buscar"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
