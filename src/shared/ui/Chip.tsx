import { Pressable, StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

type Variant = 'default' | 'filled' | 'outline';

interface Props {
  label: string;
  variant?: Variant;
  onPress?: () => void;
}

const THEMES: Record<Variant, { bg: string; color: string; border: string }> = {
  default: { bg: palette.card, color: palette.text, border: palette.border },
  filled: { bg: palette.text, color: palette.bg, border: palette.text },
  outline: { bg: 'transparent', color: palette.textSecondary, border: palette.borderStrong },
};

export function Chip({ label, variant = 'default', onPress }: Props) {
  const t = THEMES[variant];
  const Component: React.ElementType = onPress ? Pressable : View;
  return (
    <Component
      onPress={onPress}
      style={[styles.chip, { backgroundColor: t.bg, borderColor: t.border }]}
    >
      <Text variant="caption" style={{ color: t.color, fontSize: 12 }}>
        {label}
      </Text>
    </Component>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
