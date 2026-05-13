import { StyleSheet, View } from 'react-native';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  label: string;
  names: string[];
}

export function CreditLine({ label, names }: Props) {
  const unique = Array.from(new Set(names));
  if (unique.length === 0) return null;
  return (
    <View style={styles.row}>
      <Text variant="overline" style={{ width: 88 }}>
        {label}
      </Text>
      <Text
        style={{
          fontFamily: fonts.bodyMedium,
          fontSize: 14,
          lineHeight: 20,
          color: palette.text,
          flex: 1,
        }}
      >
        {unique.join(' · ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
