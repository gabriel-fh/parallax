import { Linking, Pressable, StyleSheet } from 'react-native';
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
});
