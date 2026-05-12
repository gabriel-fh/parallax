import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

interface Props {
  label: string;
  variant?: 'default' | 'filled' | 'outline';
  onPress?: () => void;
}

export function Chip({ label, variant = 'default', onPress }: Props) {
  const themeMap = {
    default: { bg: palette.card, color: palette.text, border: palette.border },
    filled: { bg: palette.text, color: palette.bg, border: palette.text },
    outline: { bg: 'transparent', color: palette.textSecondary, border: palette.borderStrong },
  } as const;
  const t = themeMap[variant];

  const Component: any = onPress ? Pressable : require('react-native').View;

  return (
    <Component
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: t.bg, borderColor: t.border },
      ]}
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
