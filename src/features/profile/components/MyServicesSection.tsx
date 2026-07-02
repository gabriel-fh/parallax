import { StyleSheet, View } from 'react-native';
import { spacing } from '@/src/shared/theme';
import { ProviderToggle, Section, Text } from '@/src/shared/ui';
import type { ProviderItem } from '@/src/data/api/types';

interface Props {
  providers: ProviderItem[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}

/** Seleção dos streamings que o usuário assina. */
export function MyServicesSection({ providers, selectedIds, onToggle }: Props) {
  if (providers.length === 0) return null;
  return (
    <Section title="Meus serviços">
      <Text variant="small" style={styles.hint}>
        Usados nos filtros e em &quot;para assistir agora&quot;.
      </Text>
      <View style={styles.grid}>
        {providers.map((p) => (
          <ProviderToggle
            key={p.provider_id}
            name={p.provider_name}
            logoPath={p.logo_path}
            selected={selectedIds.includes(p.provider_id)}
            onPress={() => onToggle(p.provider_id)}
          />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  hint: {
    paddingHorizontal: spacing.screen,
    marginTop: -8,
    marginBottom: spacing.row,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.row,
    paddingHorizontal: spacing.screen,
  },
});
