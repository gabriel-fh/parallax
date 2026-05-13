import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  label: string;
  style?: StyleProp<ViewStyle>;
}

export function Crumb({ label, style }: Props) {
  return (
    <View style={[styles.crumb, style]}>
      <Text variant="monoSmall" style={{ color: palette.textSecondary }} numberOfLines={1}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  crumb: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: 'rgba(19,19,22,0.5)',
  },
});
