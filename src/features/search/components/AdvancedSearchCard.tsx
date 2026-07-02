import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette, radii, spacing } from '@/src/shared/theme';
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
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.iconFrame}>
        <Feather name="sliders" size={16} color={palette.text} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="h3">Busca avançada</Text>
        <Text variant="small" style={{ marginTop: 2 }}>
          Ano, nota, duração, idioma e onde assistir
        </Text>
      </View>
      <Feather name="arrow-right" size={16} color={palette.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    marginTop: spacing.block,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  iconFrame: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: palette.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
});
