import { StyleSheet, View } from 'react-native';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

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
      <View>
        {visible.map((f, i) => (
          <View
            key={f.label}
            style={[styles.row, i < visible.length - 1 && styles.rowBorder]}
          >
            <Text variant="small">{f.label}</Text>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 14,
                color: palette.text,
                textAlign: 'right',
                flex: 1,
                marginLeft: 16,
              }}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: palette.border },
});
