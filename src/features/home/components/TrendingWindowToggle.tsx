import { StyleSheet, View } from 'react-native';
import { Pill, Text } from '@/src/shared/ui';
import type { TrendingWindow } from '@/src/data/queries/trending';

interface Props {
  value: TrendingWindow;
  onChange: (value: TrendingWindow) => void;
}

const OPTIONS: { value: TrendingWindow; label: string }[] = [
  { value: 'day', label: 'hoje' },
  { value: 'week', label: 'semana' },
];

export function TrendingWindowToggle({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Text variant="overline">Em alta</Text>
      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <Pill
            key={opt.value}
            label={opt.label}
            active={value === opt.value}
            onPress={() => onChange(opt.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 14,
  },
  options: { flexDirection: 'row', gap: 6 },
});
