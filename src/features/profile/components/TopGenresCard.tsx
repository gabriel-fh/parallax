import { StyleSheet, View } from 'react-native';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { TopGenre } from '../lib/useProfileViewModel';

interface Props {
  genres: TopGenre[];
}

/** Gêneros mais presentes entre assistidos e favoritos do usuário. */
export function TopGenresCard({ genres }: Props) {
  if (genres.length === 0) return null;
  const max = genres[0].count;

  return (
    <Section title="Seus gêneros">
      <View style={styles.list}>
        {genres.map((genre) => (
          <View key={genre.name} style={styles.row}>
            <Text variant="caption" style={{ color: palette.text, width: 110 }} numberOfLines={1}>
              {genre.name}
            </Text>
            <View style={styles.track}>
              {/* largura proporcional ao gênero mais frequente — valor dinâmico */}
              <View style={[styles.fill, { width: `${(genre.count / max) * 100}%` }]} />
            </View>
            <Text variant="monoSmall" style={{ width: 24, textAlign: 'right' }}>
              {genre.count}
            </Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  list: {
    marginHorizontal: spacing.screen,
    gap: spacing.row,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: palette.card,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: palette.textSecondary,
  },
});
