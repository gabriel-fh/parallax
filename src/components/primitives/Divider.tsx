import { View, StyleSheet } from 'react-native';
import { palette } from '@/src/theme/tokens';

interface Props {
  vertical?: boolean;
  strong?: boolean;
  inset?: number;
}

export function Divider({ vertical, strong, inset = 0 }: Props) {
  const color = strong ? palette.hairlineStrong : palette.hairline;
  if (vertical) {
    return (
      <View style={[styles.vertical, { backgroundColor: color, marginVertical: inset }]} />
    );
  }
  return (
    <View style={[styles.horizontal, { backgroundColor: color, marginHorizontal: inset }]} />
  );
}

const styles = StyleSheet.create({
  horizontal: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  vertical: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
});
