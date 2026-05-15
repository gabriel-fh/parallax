import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { ExternalLink, type ExternalLinkData } from './ExternalLink';

interface Props {
  title?: string;
  links: ExternalLinkData[];
}

export function ExternalLinksGroup({ title = 'Links', links }: Props) {
  const visible = links.filter((l) => l.url);
  if (visible.length === 0) return null;
  return (
    <View style={styles.group}>
      <Text variant="h2" style={{ marginBottom: 14 }}>
        {title}
      </Text>
      <View style={styles.grid}>
        {visible.map((l) => (
          <ExternalLink key={l.label} {...l} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 36, paddingHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
