import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

interface Props {
  /** Abre a roleta "não sei o que assistir". */
  onRoulette: () => void;
  rouletteEnabled: boolean;
}

/** Atalhos do segmento "Quero ver": roleta e cruzamento com streamings. */
export function LibraryToolbar({ onRoulette, rouletteEnabled }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onRoulette}
        disabled={!rouletteEnabled}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.btn,
          !rouletteEnabled && { opacity: 0.4 },
          pressed && { opacity: 0.7 },
        ]}
      >
        <View style={styles.iconFrame}>
          <Feather name="shuffle" size={14} color={palette.text} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="caption" style={{ color: palette.text }}>
            Roleta
          </Text>
          <Text variant="monoSmall" numberOfLines={1} style={{ marginTop: 1 }}>
            sorteia da lista
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => router.push(routes.watchNow)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.iconFrame}>
          <Feather name="play-circle" size={14} color={palette.text} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="caption" style={{ color: palette.text }}>
            Assistir agora
          </Text>
          <Text variant="monoSmall" numberOfLines={1} style={{ marginTop: 1 }}>
            nos seus streamings
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
    marginTop: spacing.row,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap + 2,
    paddingVertical: spacing.gap + 2,
    paddingHorizontal: spacing.gap + 2,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  iconFrame: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
