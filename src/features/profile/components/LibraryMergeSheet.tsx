import { palette, radii, spacing } from "@/src/shared/theme";
import { AppBottomSheet, Text, type AppBottomSheetRef } from "@/src/shared/ui";
import type { LibraryEntry } from "@/src/stores/library";
import { Feather } from "@expo/vector-icons";
import { forwardRef, useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface Props {
  entries: LibraryEntry[];
  onConfirm: () => void;
  onDismiss: () => void;
}

export const LibraryMergeSheet = forwardRef<AppBottomSheetRef, Props>(function LibraryMergeSheet(
  { entries, onConfirm, onDismiss },
  ref,
) {
  const visibleEntries = useMemo(() => entries.slice(0, 6), [entries]);

  const labelsFor = (entry: LibraryEntry) => {
    const labels: string[] = [];
    if (entry.watchlist) labels.push("Assistir depois");
    if (entry.favorite) labels.push("Favoritos");
    if (entry.watched) labels.push("Assistidos");
    return labels;
  };

  return (
    <AppBottomSheet ref={ref} snapPoints={["78%"]} onDismiss={onDismiss}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <Feather name="layers" size={18} color={palette.text} />
          </View>
          <View style={styles.headerText}>
            <Text variant="h3">Adicionar à sua conta</Text>
            <Text variant="bodyMuted" style={styles.subtitle}>
              Encontramos itens salvos enquanto você estava desconectado. Quer trazê-los para a sua coleção vinculada?
            </Text>
          </View>
        </View>

        <View style={styles.summary}>
          <Text variant="caption" style={styles.summaryLabel}>
            Itens prontos para integrar
          </Text>
          <Text variant="h3">{entries.length}</Text>
        </View>

        <View style={styles.list}>
          {visibleEntries.map((entry) => {
            const labels = labelsFor(entry);
            return (
              <View key={`${entry.kind}-${entry.id}`} style={styles.card}>
                <Text variant="title" numberOfLines={1}>
                  {entry.snapshot.title}
                </Text>
                <View style={styles.badges}>
                  {labels.map((label) => (
                    <View key={label} style={styles.badge}>
                      <Text variant="caption" style={styles.badgeText}>
                        {label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onConfirm}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
          >
            <Text variant="caption" style={{ color: palette.bg, fontSize: 11 }}>
              Adicionar à conta
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onDismiss}
            style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}
          >
            <Text variant="caption" style={{ color: palette.text }}>
              Agora não
            </Text>
          </Pressable>
        </View>
      </View>
    </AppBottomSheet>
  );
});

const styles = StyleSheet.create({
  sheet: {
    gap: spacing.row,
  },
  header: {
    flexDirection: "row",
    gap: spacing.row,
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: palette.cardRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  subtitle: {
    color: palette.textSecondary,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: spacing.row,
    borderRadius: radii.md,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  summaryLabel: {
    color: palette.textSecondary,
  },
  list: {
    gap: spacing.gap,
    maxHeight: 240,
  },
  card: {
    padding: spacing.row,
    borderRadius: radii.md,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 8,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: palette.cardRaised,
  },
  badgeText: {
    color: palette.textSecondary,
  },
  actions: {
    gap: 8,
    marginTop: 4,
  },
  primaryBtn: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.text,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  secondaryBtn: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
});
