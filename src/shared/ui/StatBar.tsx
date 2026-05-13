import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Stat } from './Stat';
import type { StatGridItem } from './StatGrid';

interface Props {
  items: StatGridItem[];
  withDividers?: boolean;
}

export function StatBar({ items, withDividers }: Props) {
  return (
    <View style={styles.bar}>
      {items.map((item, i) => (
        <View key={item.label} style={styles.row}>
          {withDividers && i > 0 ? <View style={styles.divider} /> : null}
          <Stat label={item.label} value={item.value} size="lg" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 14,
  },
  row: { flex: 1, flexDirection: 'row' },
  divider: { width: 1, backgroundColor: palette.border, marginRight: 14 },
});
