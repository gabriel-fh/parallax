import { StyleSheet, View } from 'react-native';

import { fonts, palette } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';

interface GenreCount {
  id: number;
  name: string;
  count: number;
}

interface Props {
  items: GenreCount[];
}

export function CompanyGenres({ items }: Props) {
  if (!items || items.length === 0) return null;
  return (
    <Section title="Gêneros recorrentes">
      <View style={styles.wrap}>
        {items.map((g) => (
          <View key={g.name} style={styles.chip}>
            <Text
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 12,
                color: palette.text,
              }}
            >
              {g.name}
            </Text>
            <Text variant="mono" style={{ fontSize: 11, color: palette.textMuted }}>
              ×{g.count}
            </Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
});
