import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

export interface ExternalLinkData {
  label: string;
  url: string;
}

interface Props extends ExternalLinkData {
  onPress?: () => void;
}

export function ExternalLink({ label, url, onPress }: Props) {
  const handle = onPress ?? (() => Linking.openURL(url).catch(() => {}));
  return (
    <Pressable onPress={handle} style={styles.link}>
      <Text variant="caption" style={{ color: palette.text }}>
        {label}
      </Text>
      <Feather name="arrow-up-right" size={12} color={palette.text} />
    </Pressable>
  );
}

interface GroupProps {
  title?: string;
  links: ExternalLinkData[];
}

export function ExternalLinksGroup({ title = 'Links', links }: GroupProps) {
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
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  group: { marginTop: 36, paddingHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
