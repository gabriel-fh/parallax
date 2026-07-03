import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { WatchPace } from '../lib/useProfileViewModel';

interface Props {
  pace: WatchPace | null;
}

/** Ritmo de exibição: mês atual (títulos + horas) comparado ao anterior. */
export function RhythmCard({ pace }: Props) {
  if (!pace) return null;

  const delta = pace.monthCount - pace.prevMonthCount;
  const trend: { icon: keyof typeof Feather.glyphMap; label: string } =
    delta > 0
      ? { icon: 'trending-up', label: `+${delta} que o mês passado` }
      : delta < 0
        ? { icon: 'trending-down', label: `${delta} que o mês passado` }
        : { icon: 'minus', label: 'no mesmo ritmo' };

  return (
    <Section title="Seu ritmo">
      <View style={styles.card}>
        <View style={styles.col}>
          <Text variant="overline">ESTE MÊS</Text>
          <Text style={styles.value}>{pace.monthCount}</Text>
          <Text variant="small">
            {pace.monthCount === 1 ? 'título' : 'títulos'} · {pace.monthHours} de tela
          </Text>
        </View>

        <View style={styles.dividerV} />

        <View style={styles.col}>
          <Text variant="overline">MÊS PASSADO</Text>
          <Text style={styles.value}>{pace.prevMonthCount}</Text>
          <View style={styles.trendRow}>
            <Feather name={trend.icon} size={12} color={palette.textSecondary} />
            <Text variant="small" numberOfLines={1}>
              {trend.label}
            </Text>
          </View>
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    padding: spacing.row + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  col: {
    flex: 1,
    gap: 4,
  },
  dividerV: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
  },
  value: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: palette.text,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
