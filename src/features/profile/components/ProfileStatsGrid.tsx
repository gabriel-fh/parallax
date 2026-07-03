import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { ProfileStat } from '../lib/useProfileViewModel';

interface Props {
  stats: ProfileStat[];
}

/** Grade 2×2 de estatísticas do usuário, com ícone e número grande. */
export function ProfileStatsGrid({ stats }: Props) {
  return (
    <View style={styles.grid}>
      {stats.map((stat) => (
        <View key={stat.label} style={styles.card}>
          <View style={styles.iconFrame}>
            <Feather name={stat.icon} size={14} color={palette.textSecondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.value}>
              {stat.value}
            </Text>
            <Text variant="overline" numberOfLines={1}>
              {stat.label.toUpperCase()}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap + 2,
    paddingHorizontal: spacing.screen,
  },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  iconFrame: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: palette.text,
  },
});
