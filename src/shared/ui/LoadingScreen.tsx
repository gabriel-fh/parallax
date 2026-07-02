import { Dimensions, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Skeleton } from './Skeleton';

const { width: WIDTH } = Dimensions.get('window');

type Variant = 'detail' | 'hero' | 'list';

interface Props {
  /**
   * detail — ficha de filme/série (backdrop + poster sobreposto + ações)
   * hero — telas com hero grande (temporada, coleção, pessoa, empresa)
   * list — listas de linhas (elenco, galeria)
   */
  variant?: Variant;
}

/** Skeleton de tela inteira — espelha o layout real de cada variante. */
export function LoadingScreen({ variant = 'detail' }: Props) {
  const insets = useSafeAreaInsets();

  if (variant === 'list') {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
        <View style={styles.listHeader}>
          <Skeleton width={40} height={40} radius={radii.pill} />
          <View style={{ gap: 6 }}>
            <Skeleton width={64} height={12} />
            <Skeleton width={150} height={18} />
          </View>
        </View>
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={styles.listRow}>
            <Skeleton width={92} height={138} radius={radii.sm} />
            <View style={{ flex: 1, gap: 8 }}>
              <Skeleton width="72%" height={16} />
              <Skeleton width={110} height={11} />
              <Skeleton width="100%" height={12} style={{ marginTop: 6 }} />
              <Skeleton width="88%" height={12} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'hero') {
    return (
      <View style={styles.root}>
        <Skeleton width="100%" height={Math.round(WIDTH * 0.86)} radius={0} />
        <View style={styles.heroBody}>
          <Skeleton width={90} height={12} />
          <Skeleton width="78%" height={30} style={{ marginTop: 12 }} />
          <Skeleton width="46%" height={30} style={{ marginTop: 8 }} />
          <View style={styles.heroBadges}>
            <Skeleton width={82} height={28} radius={radii.pill} />
            <Skeleton width={96} height={28} radius={radii.pill} />
          </View>
          <Skeleton width="100%" height={13} style={{ marginTop: 28 }} />
          <Skeleton width="94%" height={13} style={{ marginTop: 8 }} />
          <Skeleton width="60%" height={13} style={{ marginTop: 8 }} />
        </View>
      </View>
    );
  }

  // detail — mesmo esqueleto do ParallaxDetailLayout em modo poster
  return (
    <View style={styles.root}>
      <Skeleton width="100%" height={Math.round(WIDTH * 0.62)} radius={0} />

      <View style={styles.titleRow}>
        <Skeleton width={112} height={168} radius={radii.md} />
        <View style={styles.titleBlock}>
          <Skeleton width={48} height={12} />
          <Skeleton width="92%" height={24} style={{ marginTop: 10 }} />
          <Skeleton width="60%" height={24} style={{ marginTop: 6 }} />
          <Skeleton width={140} height={12} style={{ marginTop: 14 }} />
        </View>
      </View>

      <View style={styles.actions}>
        <Skeleton height={68} radius={radii.lg} style={{ flex: 1 }} />
        <Skeleton height={68} radius={radii.lg} style={{ flex: 1 }} />
        <Skeleton height={68} radius={radii.lg} style={{ flex: 1 }} />
      </View>

      <View style={styles.overview}>
        <View style={styles.chips}>
          <Skeleton width={64} height={24} radius={radii.xs} />
          <Skeleton width={80} height={24} radius={radii.xs} />
          <Skeleton width={56} height={24} radius={radii.xs} />
        </View>
        <Skeleton width="100%" height={13} style={{ marginTop: 20 }} />
        <Skeleton width="96%" height={13} style={{ marginTop: 8 }} />
        <Skeleton width="88%" height={13} style={{ marginTop: 8 }} />
        <Skeleton width="42%" height={13} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  // detail
  titleRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.screen,
    gap: 14,
    marginTop: -64,
  },
  titleBlock: { flex: 1, justifyContent: 'flex-end', paddingBottom: 4 },
  actions: {
    flexDirection: 'row',
    gap: spacing.gap,
    paddingHorizontal: spacing.screen,
    marginTop: spacing.block,
  },
  overview: { paddingHorizontal: spacing.screen, marginTop: 28 },
  chips: { flexDirection: 'row', gap: spacing.gap },
  // hero
  heroBody: { paddingHorizontal: spacing.screen, marginTop: spacing.block },
  heroBadges: { flexDirection: 'row', gap: spacing.gap, marginTop: 16 },
  // list
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: spacing.screen,
    paddingBottom: 12,
  },
  listRow: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.screen,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
});
