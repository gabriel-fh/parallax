import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import type { TrendingItem } from '@/src/data/api/types';

interface Props {
  item: TrendingItem;
  index: number;
  scrollX: SharedValue<number>;
  itemWidth: number;
  imageWidth: number;
  imageHeight: number;
  heroHeight: number;
}

export function HeroSlide({
  item,
  index,
  scrollX,
  itemWidth,
  imageWidth,
  imageHeight,
  heroHeight,
}: Props) {
  const lo = index - 1;
  const hi = index + 1;

  const imageAnimStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(scrollX.value, [lo, index, hi], [1.4, 1, 1.4], Extrapolation.CLAMP),
      },
      {
        rotate: `${interpolate(
          scrollX.value,
          [lo, index, hi],
          [15, 0, -15],
          Extrapolation.CLAMP,
        )}deg`,
      },
    ],
  }));

  const photo = buildImageUrl(item.poster_path ?? item.backdrop_path, heroBackdropSize);

  const onPress = () => {
    const kind = item.media_type === 'tv' ? 'tv' : 'movie';
    const backdropSmall = buildImageUrl(item.backdrop_path, 'w300');
    rememberPlaceholder(kind, item.id, [backdropSmall, photo]);
    prefetchImages([backdropSmall, buildImageUrl(item.backdrop_path, heroBackdropSize)]);
    router.push(kind === 'tv' ? routes.tv(item.id) : routes.movie(item.id));
  };
  const title = item.title ?? item.name ?? '';
  const year = (item.release_date ?? item.first_air_date ?? '').slice(0, 4);
  const rating =
    item.vote_average != null && item.vote_average > 0 ? item.vote_average.toFixed(1) : null;
  const isTV = item.media_type === 'tv';

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { width: itemWidth, height: heroHeight }]}
    >
      <View style={[styles.imageFrame, { width: imageWidth, height: imageHeight }]}>
        <Animated.View style={[{ width: imageWidth, height: imageHeight }, imageAnimStyle]}>
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              recyclingKey={`hero-img-${index}`}
              cachePolicy="memory-disk"
            />
          ) : (
            <View style={[{ flex: 1, backgroundColor: palette.card }, styles.heroFallback]}>
              <Feather name="film" size={48} color={palette.textMuted} />
            </View>
          )}
        </Animated.View>

        <LinearGradient
          colors={['transparent', 'rgba(10,10,11,0.9)']}
          locations={[0.4, 1]}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.text}>
          {rating ? (
            <View style={styles.ratingBadge}>
              <AntDesign name="star" size={13} color={palette.star} />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          ) : null}
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.badges}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{isTV ? 'Série' : 'Filme'}</Text>
            </View>
            {year ? (
              <View style={styles.pill}>
                <Text style={styles.pillText}>{year}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { justifyContent: 'center', alignItems: 'center' },
  imageFrame: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  heroFallback: { alignItems: 'center', justifyContent: 'center' },
  text: { position: 'absolute', bottom: 20, left: 20, right: 20, gap: 10 },
  ratingBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,210,74,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 15,
    color: palette.star,
    includeFontPadding: false,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 24,
    lineHeight: 29,
    color: palette.text,
    includeFontPadding: false,
  },
  badges: { flexDirection: 'row', gap: 8 },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pillText: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 14,
    color: 'rgba(255,255,255,0.7)',
    includeFontPadding: false,
  },
});
