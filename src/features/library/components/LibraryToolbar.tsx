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
        <Feather name="shuffle" size={15} color={palette.text} />
        <Text variant="caption" style={{ color: palette.text }}>
          Roleta
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push(routes.watchNow)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.7 }]}
      >
        <Feather name="play-circle" size={15} color={palette.text} />
        <Text variant="caption" style={{ color: palette.text }}>
          Para assistir agora
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
    marginTop: 18,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gap,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
});
