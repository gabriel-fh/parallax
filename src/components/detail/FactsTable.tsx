import { StyleSheet, View } from 'react-native';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';

export interface Fact {
  label: string;
  value: string | null | undefined;
}

interface Props {
  facts: Fact[];
  title?: string;
}

export function FactsTable({ facts, title = 'Detalhes' }: Props) {
  const visible = facts.filter((f) => f.value && f.value !== '—');
  if (visible.length === 0) return null;
  return (
    <View style={styles.wrapper}>
      <Text variant="h2" style={{ marginBottom: 14 }}>
        {title}
      </Text>
      <View style={styles.table}>
        {visible.map((f, i) => (
          <View key={f.label} style={[styles.row, i < visible.length - 1 && styles.rowBorder]}>
            <Text variant="small">{f.label}</Text>
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_500Medium',
                fontSize: 14,
                color: palette.text,
                textAlign: 'right',
                flex: 1,
                marginLeft: 16,
              }}
              numberOfLines={2}
            >
              {f.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, marginTop: 36 },
  table: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
});
