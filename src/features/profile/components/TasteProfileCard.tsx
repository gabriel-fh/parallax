import { StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { MediaSplit, TopGenre } from '../lib/useProfileViewModel';

interface Props {
  genres: TopGenre[];
  split: MediaSplit;
}

/** Perfil de gosto do usuário: divisão filmes × séries + gêneros ranqueados. */
export function TasteProfileCard({ genres, split }: Props) {
  const total = split.movies + split.tv;
  if (total === 0 && genres.length === 0) return null;

  const maxCount = genres[0]?.count ?? 1;

  return (
    <Section title="Seu gosto">
      <View style={styles.card}>
        {total > 0 ? (
          <View>
            <View style={styles.splitLabels}>
              <View style={styles.splitLabel}>
                <Feather name="film" size={12} color={palette.text} />
                <Text variant="caption" style={{ color: palette.text }}>
                  {split.movies} {split.movies === 1 ? 'filme' : 'filmes'}
                </Text>
              </View>
              <View style={styles.splitLabel}>
                <Text variant="caption">
                  {split.tv} {split.tv === 1 ? 'série' : 'séries'}
                </Text>
                <Feather name="tv" size={12} color={palette.textSecondary} />
              </View>
            </View>
            <View style={styles.splitBar}>
              {split.movies > 0 ? (
                <View style={[styles.splitSegment, { flex: split.movies, backgroundColor: palette.text }]} />
              ) : null}
              {split.tv > 0 ? (
                <View
                  style={[styles.splitSegment, { flex: split.tv, backgroundColor: palette.textMuted }]}
                />
              ) : null}
            </View>
          </View>
        ) : null}

        {total > 0 && genres.length > 0 ? <View style={styles.divider} /> : null}

        {genres.length > 0 ? (
          <View style={styles.genreList}>
            {genres.map((genre) => (
              <View key={genre.name}>
                <View style={styles.genreRow}>
                  <Text variant="caption" numberOfLines={1} style={styles.genreName}>
                    {genre.name}
                  </Text>
                  <Text style={styles.genreCount}>
                    {genre.count} {genre.count === 1 ? 'título' : 'títulos'}
                  </Text>
                </View>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      { width: `${Math.max(8, Math.round((genre.count / maxCount) * 100))}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        ) : null}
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
  splitLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.gap,
  },
  splitLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  splitBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
    gap: 3,
  },
  splitSegment: {
    borderRadius: radii.pill,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
    marginVertical: spacing.row,
  },
  genreList: {
    gap: spacing.row - 2,
  },
  genreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
    marginBottom: 6,
  },
  genreName: {
    flex: 1,
    color: palette.text,
  },
  genreCount: {
    fontFamily: fonts.mono,
    fontSize: 11,
    lineHeight: 14,
    color: palette.textSecondary,
  },
  track: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: palette.cardRaised,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: palette.text,
  },
});
