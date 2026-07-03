import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import {
  formatRating,
  formatYear,
  prefetchImages,
  rememberPlaceholder,
  routes,
} from '@/src/shared/lib';
import { fonts, palette, radii } from '@/src/shared/theme';
import { MetaDot, Text } from '@/src/shared/ui';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

interface Props {
  kind: MediaKind;
  item: MovieSummary | TvSummary;
  eyebrow?: string;
}

const POSTER_W = 92;
const POSTER_H = Math.round(POSTER_W * 1.5);

function MediaSummaryRowImpl({ kind, item, eyebrow }: Props) {
  const title =
    kind === 'movie' ? (item as MovieSummary).title : (item as TvSummary).name;
  const date =
    kind === 'movie'
      ? (item as MovieSummary).release_date
      : (item as TvSummary).first_air_date;
  const poster = buildImageUrl(item.poster_path, 'w300');
  const backdropSmall = buildImageUrl(item.backdrop_path, 'w300');

  const onPress = () => {
    rememberPlaceholder(kind, item.id, [backdropSmall, poster]);
    prefetchImages([
      backdropSmall,
      buildImageUrl(item.backdrop_path, heroBackdropSize),
      buildImageUrl(item.poster_path, 'w500'),
    ]);
    router.push(kind === 'tv' ? routes.tv(item.id) : routes.movie(item.id));
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.posterFrame}>
        {poster ? (
          <Image
            source={{ uri: poster }}
            style={styles.poster}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`media-row-${kind}-${item.id}`}
          />
        ) : (
          <View style={[styles.poster, styles.posterFallback]}>
            <Feather name="film" size={22} color={palette.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        {eyebrow ? (
          <Text variant="small" style={{ color: palette.textSecondary, marginBottom: 4 }}>
            {eyebrow}
          </Text>
        ) : null}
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
          {title}
        </Text>

        <View style={styles.meta}>
          {date ? (
            <Text variant="mono" style={{ fontSize: 11, color: palette.textSecondary }}>
              {formatYear(date)}
            </Text>
          ) : null}
          {item.vote_average > 0 ? (
            <>
              {date ? <MetaDot /> : null}
              <AntDesign name="star" size={11} color={palette.star} />
              <Text variant="mono" style={{ fontSize: 11, color: palette.star }}>
                {formatRating(item.vote_average)}
              </Text>
            </>
          ) : null}
        </View>

        {item.overview ? (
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
            {item.overview}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export const MediaSummaryRow = memo(MediaSummaryRowImpl);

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
});
