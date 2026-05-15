import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';

interface Props {
  opacity?: number;
}

export function SearchResultSkeleton({ opacity = 1 }: Props) {
  return (
    <View style={[styles.row, { opacity }]}>
      <View style={styles.thumb} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={[styles.line, { width: '30%', height: 11 }]} />
        <View style={[styles.line, { width: '75%', height: 15 }]} />
        <View style={[styles.line, { width: '40%', height: 11 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  thumb: {
    width: 48,
    height: 70,
    borderRadius: 6,
    backgroundColor: palette.bg,
  },
  line: {
    borderRadius: 4,
    backgroundColor: palette.bg,
  },
});
