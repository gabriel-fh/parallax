import { Pressable, StyleSheet, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

/** Chamada compacta para a Retrospectiva. */
export function WrappedBanner() {
  return (
    <Pressable
      onPress={() => router.push(routes.wrapped)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}
    >
      <View style={styles.iconFrame}>
        <AntDesign name="star" size={16} color={palette.star} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="h3">Retrospectiva</Text>
        <Text variant="small" style={{ marginTop: 2 }}>
          Sua jornada no cinema, em números
        </Text>
      </View>
      <Feather name="chevron-right" size={16} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    marginTop: spacing.gap + 2,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  iconFrame: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
