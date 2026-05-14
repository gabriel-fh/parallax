import { StyleSheet, View } from 'react-native';

import { fonts, palette } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { CompanyAlternativeName } from '@/src/data/api/types';

interface Props {
  items: CompanyAlternativeName[];
}

export function CompanyAlternativeNames({ items }: Props) {
  if (!items || items.length === 0) return null;
  return (
    <Section title="Outros nomes" count={String(items.length)}>
      <View style={styles.wrap}>
        {items.map((n, i) => (
          <View
            key={`${n.name}-${i}`}
            style={[styles.row, i < items.length - 1 && styles.divider]}
          >
            <Text
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 14,
                color: palette.text,
                flex: 1,
              }}
              numberOfLines={2}
            >
              {n.name}
            </Text>
            {n.type ? (
              <Text variant="mono" style={{ fontSize: 11, color: palette.textMuted }}>
                {n.type}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: palette.border },
});
