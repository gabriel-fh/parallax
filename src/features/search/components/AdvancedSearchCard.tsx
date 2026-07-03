import { Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { useDiscoverFilters } from '@/src/stores/discoverFilters';

/** Atalho da busca para a descoberta com filtros avançados. */
export function AdvancedSearchCard() {
  const reset = useDiscoverFilters((s) => s.reset);

  const open = () => {
    reset();
    router.push(routes.discover);
  };

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      hitSlop={8}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Feather name="sliders" size={14} color={palette.textSecondary} />
      <Text variant="caption" style={styles.label}>
        Busca avançada
      </Text>
      <Feather name="chevron-right" size={14} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.gap,
    marginHorizontal: spacing.screen,
    marginTop: spacing.block,
  },
  label: {
    color: palette.textSecondary,
  },
});
