import { routes } from "@/src/shared/lib";
import { palette, radii, spacing } from "@/src/shared/theme";
import { Text } from "@/src/shared/ui";
import { useDiscoverFilters } from "@/src/stores/discoverFilters";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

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
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.iconWrap}>
        <Feather name="sliders" size={16} color={palette.text} />
      </View>

      <View style={styles.content}>
        <Text variant="title" style={styles.title}>
          Busca avançada
        </Text>
        <Text variant="caption" style={styles.subtitle}>
          Filtre por gênero, ano, mídia e muito mais
        </Text>
      </View>

      <Feather name="chevron-right" size={16} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    gap: spacing.gap,
    marginHorizontal: spacing.screen,
    marginTop: spacing.block,
    paddingHorizontal: spacing.row,
    paddingVertical: spacing.row,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
  },
  pressed: {
    opacity: 0.9,
    backgroundColor: palette.cardRaised,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.cardRaised,
  },
  content: {
    flex: 1,
  },
  title: {
    color: palette.text,
  },
  subtitle: {
    color: palette.textSecondary,
    marginTop: 2,
  },
});
