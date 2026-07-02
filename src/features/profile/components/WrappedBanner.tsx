import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

/** Chamada para a Retrospectiva — números da jornada do usuário. */
export function WrappedBanner() {
  return (
    <Pressable
      onPress={() => router.push(routes.wrapped)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.textBlock}>
        <Text variant="overline" style={{ color: palette.star }}>
          RETROSPECTIVA
        </Text>
        <Text style={styles.title}>Sua jornada{'\n'}no cinema</Text>
        <Text variant="small" style={{ marginTop: 6 }}>
          Horas, gêneros e os números do que você já viu
        </Text>
      </View>
      <View style={styles.arrow}>
        <Feather name="arrow-up-right" size={18} color={palette.bg} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.screen,
    marginTop: spacing.section,
    padding: spacing.screen,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surface,
    overflow: 'hidden',
  },
  textBlock: { flex: 1 },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.8,
    color: palette.text,
    marginTop: 8,
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
