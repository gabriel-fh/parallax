import { StyleSheet, View } from 'react-native';
import { LogoChip, Text } from '@/src/shared/ui';
import { useWatchProviders } from '../lib/useWatchProviders';
import type { WatchProviders } from '@/src/data/api/types';

interface Props {
  providers?: WatchProviders;
  title?: string;
  region?: string;
  fallbackRegion?: string;
  max?: number;
}

export function WatchProvidersBlock({
  providers,
  title = 'Onde assistir',
  region,
  fallbackRegion,
  max,
}: Props) {
  const { list, hasAny } = useWatchProviders(providers, { region, fallbackRegion, max });
  if (!hasAny) return null;
  return (
    <View style={styles.wrapper}>
      <Text variant="h2" style={{ marginBottom: 14 }}>
        {title}
      </Text>
      <View style={styles.grid}>
        {list.map((p) => (
          <LogoChip
            key={p.provider_id}
            name={p.provider_name}
            logoPath={p.logo_path}
            fallbackIcon="play"
            imageSize="w185"
            fit="cover"
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: 36, paddingHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
