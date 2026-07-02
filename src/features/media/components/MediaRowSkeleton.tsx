import { StyleSheet, View } from 'react-native';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Skeleton } from '@/src/shared/ui';

/** Placeholder com as mesmas medidas do MediaSummaryRow. */
export function MediaRowSkeleton() {
  return (
    <View style={styles.row}>
      <Skeleton width={92} height={138} radius={radii.sm} />
      <View style={styles.body}>
        <Skeleton width="76%" height={16} />
        <Skeleton width={96} height={11} style={{ marginTop: 8 }} />
        <Skeleton width="100%" height={12} style={{ marginTop: 12 }} />
        <Skeleton width="94%" height={12} style={{ marginTop: 6 }} />
        <Skeleton width="58%" height={12} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.screen,
    paddingHorizontal: spacing.screen,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    gap: 14,
  },
  body: { flex: 1, paddingTop: 2 },
});
