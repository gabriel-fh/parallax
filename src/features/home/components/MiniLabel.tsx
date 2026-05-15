import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  label: string;
}

export function MiniLabel({ label }: Props) {
  return (
    <View style={styles.pill}>
      <Text variant="caption" style={{ color: palette.textSecondary, fontSize: 11 }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
});
