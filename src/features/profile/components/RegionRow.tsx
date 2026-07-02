import { Pill, Section } from '@/src/shared/ui';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/src/shared/theme';

interface Props {
  value: string;
  onChange: (region: string) => void;
}

const REGIONS = [
  { value: 'BR', label: 'Brasil' },
  { value: 'PT', label: 'Portugal' },
  { value: 'US', label: 'EUA' },
];

/** Região usada para disponibilidade em streamings. */
export function RegionRow({ value, onChange }: Props) {
  return (
    <Section title="Região">
      <View style={styles.row}>
        {REGIONS.map((region) => (
          <Pill
            key={region.value}
            label={region.label}
            active={value === region.value}
            onPress={() => onChange(region.value)}
          />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
  },
});
