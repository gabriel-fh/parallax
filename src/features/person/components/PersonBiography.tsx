import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  text?: string | null;
}

export function PersonBiography({ text }: Props) {
  if (!text) return null;
  return (
    <View style={styles.wrap}>
      <Text variant="h2" style={{ marginBottom: 12 }}>
        Biografia
      </Text>
      <Text variant="body" style={{ color: palette.textSecondary, lineHeight: 24 }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, marginTop: 24 },
});
