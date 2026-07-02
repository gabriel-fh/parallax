import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { useRecentSearches } from '@/src/stores/recentSearches';

interface Props {
  onSelect: (term: string) => void;
}

/** Chips com os últimos termos buscados. */
export function RecentSearches({ onSelect }: Props) {
  const terms = useRecentSearches((s) => s.terms);
  const clear = useRecentSearches((s) => s.clear);

  if (terms.length === 0) return null;

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text variant="overline">BUSCAS RECENTES</Text>
        <Pressable onPress={clear} hitSlop={8}>
          <Text variant="caption" style={{ color: palette.textMuted }}>
            Limpar
          </Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        keyboardShouldPersistTaps="handled"
      >
        {terms.map((term) => (
          <Pressable
            key={term}
            onPress={() => onSelect(term)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
          >
            <Feather name="clock" size={11} color={palette.textMuted} />
            <Text variant="caption" style={{ color: palette.text }}>
              {term}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.block },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    marginBottom: 10,
  },
  chips: {
    paddingHorizontal: spacing.screen,
    gap: spacing.gap,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.row,
    height: 34,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
});
