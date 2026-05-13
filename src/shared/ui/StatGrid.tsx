import { StyleSheet, View } from 'react-native';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from './Text';

export interface StatGridItem {
  label: string;
  value: string;
}

interface Props {
  items: StatGridItem[];
  columns?: number;
}

export function StatGrid({ items, columns = 2 }: Props) {
  const visible = items.filter((i) => i.value && i.value !== '—');
  if (visible.length === 0) return null;
  return (
    <View style={styles.grid}>
      {visible.map((item) => (
        <View
          key={item.label}
          style={[
            styles.cell,
            { width: `${100 / columns}%` },
          ]}
        >
          <Text variant="overline">{item.label}</Text>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: fonts.bodyBold,
              fontSize: 18,
              lineHeight: 22,
              color: palette.text,
              marginTop: 6,
            }}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 20,
    marginTop: 32,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  cell: {
    paddingVertical: 18,
    paddingRight: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
});
