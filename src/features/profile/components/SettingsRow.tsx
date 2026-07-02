import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  /** Valor à direita (ex.: "3 serviços", "Brasil"). */
  value?: string;
  onPress: () => void;
  /** Tinge o texto (ex.: sair da conta). */
  destructive?: boolean;
}

/** Linha de configuração: ícone + rótulo + valor + chevron. */
export function SettingsRow({ icon, label, value, onPress, destructive }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.iconFrame}>
        <Feather
          name={icon}
          size={15}
          color={destructive ? palette.danger : palette.text}
        />
      </View>
      <Text
        variant="title"
        style={{ flex: 1, color: destructive ? palette.danger : palette.text }}
      >
        {label}
      </Text>
      {value ? (
        <Text variant="small" style={{ color: palette.textMuted }}>
          {value}
        </Text>
      ) : null}
      <Feather name="chevron-right" size={16} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    paddingVertical: spacing.row,
    paddingHorizontal: spacing.row,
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
