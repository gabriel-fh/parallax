import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette } from '@/src/shared/theme';
import { MetaDot, RatingBadge, Text } from '@/src/shared/ui';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { formatYear, prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import type { TrendingItem } from '@/src/data/api/types';

interface Props {
  item: TrendingItem;
}

export function SearchMediaRow({ item }: Props) {
  const kind = item.media_type === 'tv' ? 'tv' : 'movie';
  const title = item.title ?? item.name ?? '';
  const date = item.release_date ?? item.first_air_date ?? '';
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
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.thumb}>
        {item.poster_path ? (
          <Image
            source={{ uri: poster ?? undefined }}
            style={styles.fill}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`search-media-${item.id}`}
          />
        ) : (
          <Feather name="film" size={18} color={palette.textMuted} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="small">{kind === 'tv' ? 'Série' : 'Filme'}</Text>
        <Text variant="h3" numberOfLines={2} style={{ marginTop: 2 }}>
          {title}
        </Text>
        <View style={styles.meta}>
          <Text variant="monoSmall">{formatYear(date)}</Text>
          {item.vote_average && item.vote_average > 0 ? (
            <>
              <MetaDot />
              <RatingBadge rating={item.vote_average} iconSize={11} textStyle={{ fontSize: 11 }} />
            </>
          ) : null}
        </View>
      </View>
      <Feather name="arrow-up-right" size={16} color={palette.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  thumb: {
    width: 48,
    height: 70,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: { width: '100%', height: '100%' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
});
