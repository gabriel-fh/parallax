import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { NavButton } from './NavButton';

interface NavEntry {
  label: string;
  hint?: string;
  disabled?: boolean;
  onPress: () => void;
}

interface Props {
  prev: NavEntry;
  next: NavEntry;
}

export function NavBar({ prev, next }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.divider} />
      <View style={styles.row}>
        <NavButton direction="prev" {...prev} />
        <NavButton direction="next" {...next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 32, paddingHorizontal: 20 },
  divider: { height: 1, backgroundColor: palette.border, marginBottom: 18 },
  row: { flexDirection: 'row', gap: 10 },
});
