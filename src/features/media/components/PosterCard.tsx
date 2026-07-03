import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette, radii } from '@/src/shared/theme';
import { Text, RatingBadge, MetaDot } from '@/src/shared/ui';
import { formatYear, prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import type { MediaKind } from '@/src/data/api/types';

interface Props {
  id: number;
  kind: MediaKind;
  title: string;
  posterPath: string | null;
  /** Optional backdrop available on the list payload — used to prefetch the detail's hero. */
  backdropPath?: string | null;
  year?: string;
  rating?: number;
  rank?: number;
  /** Nota pessoal do usuário (1–10) — badge dourado no canto do poster. */
  personalRating?: number;
  width?: number;
}

const BASE_WIDTH = 130;

export function PosterCard({
  id,
  kind,
  title,
  posterPath,
  backdropPath,
  year,
  rating,
  rank,
  personalRating,
  width = 124,
}: Props) {
  const height = Math.round(width * 1.5);
  const scale = width / BASE_WIDTH;
  const titleSize = Math.round(15 * scale);
  const titleLine = Math.round(20 * scale);
  const metaSize = Math.round(11 * scale);
  const metaLine = Math.round(14 * scale);
  const rankSize = Math.round(11 * scale);

  const poster = buildImageUrl(posterPath, 'w500');
  const backdropSmall = buildImageUrl(backdropPath, 'w300');

  const onPress = () => {
    rememberPlaceholder(kind, id, [backdropSmall, poster]);
    prefetchImages([backdropSmall, buildImageUrl(backdropPath, heroBackdropSize), buildImageUrl(posterPath, 'w500')]);
    router.push(kind === 'tv' ? routes.tv(id) : routes.movie(id));
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, { width, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.poster, { width, height }]}>
        {poster ? (
          <Image
            source={{ uri: poster }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`poster-${kind}-${id}`}
          />
        ) : (
          <View style={[styles.image, styles.fallback]}>
            <Feather name="film" size={Math.round(28 * scale)} color={palette.textMuted} />
          </View>
        )}
        {typeof rank === 'number' ? (
          <View style={styles.rank}>
            <Text variant="mono" style={{ color: palette.text, fontSize: rankSize }}>
              {String(rank).padStart(2, '0')}
            </Text>
          </View>
        ) : null}
        {typeof personalRating === 'number' ? (
          <View style={styles.personalRating}>
            <Text variant="mono" style={{ color: palette.star, fontSize: rankSize }}>
              ★ {personalRating}
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        variant="title"
        numberOfLines={2}
        ellipsizeMode="tail"
        style={{ marginTop: 10, fontSize: titleSize, lineHeight: titleLine }}
      >
        {title}
      </Text>
      <View style={styles.meta}>
        <Text variant="monoSmall" style={{ fontSize: metaSize, lineHeight: metaLine }}>
          {formatYear(year)}
        </Text>
        {typeof rating === 'number' && rating > 0 ? (
          <>
            <MetaDot />
            <RatingBadge
              rating={rating}
              iconSize={metaSize}
              textStyle={{ fontSize: metaSize, lineHeight: metaLine }}
            />
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginRight: 14 },
  poster: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  rank: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  personalRating: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: palette.scrim,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
