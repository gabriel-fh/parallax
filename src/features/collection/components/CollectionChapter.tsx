import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';

import { fonts, palette, radii } from '@/src/shared/theme';
import { MetaDot, Text } from '@/src/shared/ui';
import {
  formatRating,
  formatYear,
  prefetchImages,
  rememberPlaceholder,
  routes,
} from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import type { MovieSummary } from '@/src/data/api/types';

interface Props {
  index: number;
  movie: MovieSummary;
  /** Progresso "já assisti" — omitir esconde o check. */
  watched?: boolean;
  onToggleWatched?: (movie: MovieSummary) => void;
}

export function CollectionChapter({ index, movie, watched, onToggleWatched }: Props) {
  const poster = buildImageUrl(movie.poster_path, 'w300');

  const backdropSmall = buildImageUrl(movie.backdrop_path, 'w300');

  const onPress = () => {
    rememberPlaceholder('movie', movie.id, [backdropSmall, poster]);
    prefetchImages([
      backdropSmall,
      buildImageUrl(movie.backdrop_path, heroBackdropSize),
      buildImageUrl(movie.poster_path, 'w500'),
    ]);
    router.push(routes.movie(movie.id));
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.index}>{String(index).padStart(2, '0')}</Text>

      <View style={styles.posterFrame}>
        {poster ? (
          <Image
            source={{ uri: poster }}
            style={styles.poster}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`coll-part-${movie.id}`}
          />
        ) : (
          <View style={[styles.poster, styles.posterFallback]}>
            <Feather name="film" size={20} color={palette.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: 16,
            lineHeight: 20,
            color: palette.text,
            letterSpacing: -0.2,
          }}
        >
          {movie.title}
        </Text>
        <View style={styles.meta}>
          <Text variant="mono" style={{ fontSize: 11, color: palette.textSecondary }}>
            {formatYear(movie.release_date)}
          </Text>
          {movie.vote_average > 0 ? (
            <>
              <MetaDot />
              <AntDesign name="star" size={11} color={palette.star} />
              <Text variant="mono" style={{ fontSize: 11, color: palette.star }}>
                {formatRating(movie.vote_average)}
              </Text>
            </>
          ) : null}
        </View>
        {movie.overview ? (
          <Text
            numberOfLines={3}
            style={{
              fontFamily: fonts.body,
              fontSize: 13,
              lineHeight: 19,
              color: palette.textSecondary,
              marginTop: 8,
            }}
          >
            {movie.overview}
          </Text>
        ) : null}
      </View>

      {onToggleWatched ? (
        <Pressable
          onPress={() => onToggleWatched(movie)}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: watched }}
          accessibilityLabel={watched ? 'Marcar como não assistido' : 'Marcar como assistido'}
          style={[styles.check, watched && styles.checkActive]}
        >
          <Feather name="check" size={14} color={watched ? palette.bg : palette.textMuted} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const POSTER_W = 78;
const POSTER_H = Math.round(POSTER_W * 1.5);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    gap: 14,
  },
  index: {
    fontFamily: fonts.monoMedium,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.8,
    color: palette.textMuted,
    width: 36,
    paddingTop: 2,
    includeFontPadding: false,
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { backgroundColor: palette.cardRaised, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, paddingTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  check: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  checkActive: {
    backgroundColor: palette.text,
    borderColor: palette.text,
  },
});
