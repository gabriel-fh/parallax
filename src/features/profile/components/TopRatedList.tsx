import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { buildImageUrl } from '@/src/data/api/client';
import { formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Section, Text } from '@/src/shared/ui';
import type { LibraryEntry } from '@/src/stores/library';

interface Props {
  entries: LibraryEntry[];
}

const POSTER_W = 44;
const POSTER_H = Math.round(POSTER_W * 1.5);

const formatStars = (rating: number) => (rating / 2).toFixed(1).replace('.0', '');

/** Pódio das melhores notas dadas pelo usuário. */
export function TopRatedList({ entries }: Props) {
  if (entries.length === 0) return null;
  return (
    <Section title="Suas melhores notas">
      <View style={styles.card}>
        {entries.map((entry, i) => (
          <Pressable
            key={`${entry.kind}-${entry.id}`}
            onPress={() =>
              router.push(entry.kind === 'tv' ? routes.tv(entry.id) : routes.movie(entry.id))
            }
            style={({ pressed }) => [
              styles.row,
              i > 0 && styles.rowBorder,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.rank}>{i + 1}</Text>
            <View style={styles.posterFrame}>
              {entry.snapshot.posterPath ? (
                <Image
                  source={{ uri: buildImageUrl(entry.snapshot.posterPath, 'w185') ?? undefined }}
                  style={styles.poster}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
              ) : (
                <View style={[styles.poster, styles.posterFallback]}>
                  <Feather name="film" size={14} color={palette.textMuted} />
                </View>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.title}>
                {entry.snapshot.title}
              </Text>
              <Text variant="monoSmall" style={{ marginTop: 2 }}>
                {entry.kind === 'movie' ? 'Filme' : 'Série'} · {formatYear(entry.snapshot.date)}
              </Text>
            </View>
            <View style={styles.score}>
              <AntDesign name="star" size={11} color={palette.star} />
              <Text variant="mono" style={{ color: palette.star, fontSize: 12 }}>
                {formatStars(entry.rating ?? 0)}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.screen,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    paddingHorizontal: spacing.row,
    paddingVertical: 10,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.border,
  },
  rank: {
    width: 16,
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    color: palette.textMuted,
    textAlign: 'center',
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.xs,
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    lineHeight: 18,
    color: palette.text,
    letterSpacing: -0.2,
  },
  score: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
