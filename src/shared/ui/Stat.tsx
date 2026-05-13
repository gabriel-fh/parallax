import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  label: string;
  value: string;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

const sizes = {
  sm: { fontSize: 14, lineHeight: 18 },
  md: { fontSize: 18, lineHeight: 22 },
  lg: { fontSize: 24, lineHeight: 28 },
} as const;

export function Stat({ label, value, size = 'md', style }: Props) {
  const s = sizes[size];
  return (
    <View style={[styles.cell, style]}>
      <Text variant="overline">{label}</Text>
      <Text
        numberOfLines={1}
        style={{
          fontFamily: fonts.bodyBold,
          fontSize: s.fontSize,
          lineHeight: s.lineHeight,
          color: palette.text,
          marginTop: 6,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
});
