import { StyleSheet, View } from 'react-native';
import { palette, radii } from '@/src/theme/tokens';

interface Props {
  count?: number;
  width?: number;
}

export function LoaderRail({ count = 6, width = 124 }: Props) {
  const height = Math.round(width * 1.5);
  return (
    <View style={styles.row}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.skeleton,
            { width, height, opacity: Math.max(0.2, 1 - i * 0.1), marginRight: 14 },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  skeleton: {
    backgroundColor: palette.card,
    borderRadius: radii.md,
  },
});
