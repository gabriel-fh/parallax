import { StyleSheet, View } from 'react-native';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { TopGenre } from '../lib/useProfileViewModel';

interface Props {
  genres: TopGenre[];
}

/** Opacidades decrescentes — do gênero mais presente ao menos. */
const SEGMENT_OPACITY = [1, 0.55, 0.32, 0.18];

/** Distribuição dos gêneros do usuário: barra única segmentada + legenda. */
export function TopGenresCard({ genres }: Props) {
  if (genres.length === 0) return null;
  const total = genres.reduce((sum, g) => sum + g.count, 0);

  return (
    <Section title="Seus gêneros">
      <View style={styles.card}>
        <View style={styles.bar}>
          {genres.map((genre, i) => (
            <View
              key={genre.name}
              style={[
                styles.segment,
                {
                  flex: genre.count,
                  backgroundColor: palette.text,
                  opacity: SEGMENT_OPACITY[i] ?? 0.12,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.legend}>
          {genres.map((genre, i) => (
            <View key={genre.name} style={styles.legendRow}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: palette.text, opacity: SEGMENT_OPACITY[i] ?? 0.12 },
                ]}
              />
              <Text variant="caption" style={{ flex: 1, color: palette.text }} numberOfLines={1}>
                {genre.name}
              </Text>
              <Text style={styles.percent}>{Math.round((genre.count / total) * 100)}%</Text>
            </View>
          ))}
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.screen,
    padding: spacing.row + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden',
    gap: 3,
  },
  segment: {
    // borderRadius: radii.pill,
  },
  legend: {
    marginTop: spacing.row,
    gap: spacing.gap + 2,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap + 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  percent: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 14,
    color: palette.textSecondary,
  },
});
