import { StyleSheet, View, ViewStyle } from 'react-native';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

interface Props {
  label: string;
  value: string;
  accent?: boolean;
  style?: ViewStyle;
}

export function StatBlock({ label, value, accent, style }: Props) {
  return (
    <View style={[styles.wrapper, style]}>
      <Text variant="overline" style={{ color: palette.ash, fontSize: 9 }}>
        {label}
      </Text>
      <Text
        style={{
          fontFamily: 'Fraunces_500Medium',
          fontSize: 22,
          lineHeight: 26,
          color: accent ? palette.saffron : palette.cream,
          marginTop: 6,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingVertical: 4 },
});
