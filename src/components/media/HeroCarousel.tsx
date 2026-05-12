import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AntDesign from '@expo/vector-icons/AntDesign';
import Animated, {
  useSharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  scrollTo,
  interpolate,
  Extrapolation,
  type SharedValue,
} from 'react-native-reanimated';

import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import type { TrendingItem } from '@/src/services/api/types';

const { width: W, height: H } = Dimensions.get('window');

const ITEM_W = W;
const SPACING = 20;
const IMG_W = ITEM_W - SPACING * 2;
const IMG_H = Math.round(H * 0.75) - SPACING * 2;
export const HERO_H = Math.round(H * 0.75);

const AUTOPLAY_MS = 3500;
const START = 1; // index of the first real item inside the cloned list

interface Props {
  items: TrendingItem[];
}

/**
 * Clone layout: [last_clone, item0, item1, …, itemN, first_clone]
 *
 * Uses ScrollView (not FlatList) so every item — including the clones — stays
 * mounted forever. No virtualization means no remount flash when wrapping.
 *
 * Clone detection happens inside the onScroll worklet. When the page reaches a
 * clone, scrollTo + scrollX are updated in the same worklet so the animated
 * styles and native position are in sync the next frame.
 */
export function HeroCarousel({ items }: Props) {
  const clonedData = useMemo<TrendingItem[]>(() => {
    if (items.length <= 1) return items;
    return [items[items.length - 1], ...items, items[0]];
  }, [items]);

  const lastReal = clonedData.length - 2;
  const rightClone = clonedData.length - 1;

  const scrollX = useSharedValue(START);
  const currentPage = useSharedValue(START);

  const listRef = useAnimatedRef<Animated.ScrollView>();
  const isUserScrollingRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const advancePage = useCallback(() => {
    if (isUserScrollingRef.current) return;
    const next = currentPage.value + 1;
    listRef.current?.scrollTo({ x: next * ITEM_W, animated: true });
  }, [currentPage, listRef]);

  const restartAutoplay = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    autoTimerRef.current = setInterval(advancePage, AUTOPLAY_MS);
  }, [advancePage]);

  useEffect(() => {
    restartAutoplay();
    return () => { if (autoTimerRef.current) clearInterval(autoTimerRef.current); };
  }, [restartAutoplay]);

  const onScroll = useAnimatedScrollHandler((e) => {
    const page = e.contentOffset.x / ITEM_W;
    if (page >= rightClone) {
      scrollX.value = START;
      scrollTo(listRef, START * ITEM_W, 0, false);
      currentPage.value = START;
      return;
    }
    if (page <= 0) {
      scrollX.value = lastReal;
      scrollTo(listRef, lastReal * ITEM_W, 0, false);
      currentPage.value = lastReal;
      return;
    }
    scrollX.value = page;
  });

  const onScrollBeginDrag = useCallback(() => {
    isUserScrollingRef.current = true;
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
  }, []);

  const onMomentumScrollEnd = useCallback(
    (e: any) => {
      isUserScrollingRef.current = false;
      const page = Math.round(e.nativeEvent.contentOffset.x / ITEM_W);
      if (page > 0 && page < rightClone) {
        currentPage.value = page;
      }
      restartAutoplay();
    },
    [rightClone, currentPage, restartAutoplay],
  );

  return (
    <Animated.ScrollView
      ref={listRef}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      bounces={false}
      overScrollMode="never"
      contentOffset={{ x: START * ITEM_W, y: 0 }}
      onScroll={onScroll}
      scrollEventThrottle={16}
      onScrollBeginDrag={onScrollBeginDrag}
      onMomentumScrollEnd={onMomentumScrollEnd}
    >
      {clonedData.map((item, index) => (
        <HeroItem
          key={`hero-${index}`}
          item={item}
          index={index}
          scrollX={scrollX}
        />
      ))}
    </Animated.ScrollView>
  );
}

function HeroItem({
  item,
  index,
  scrollX,
}: {
  item: TrendingItem;
  index: number;
  scrollX: SharedValue<number>;
}) {
  const lo = index - 1;
  const hi = index + 1;

  const imageAnimStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(scrollX.value, [lo, index, hi], [1.4, 1, 1.4], Extrapolation.CLAMP),
      },
      {
        rotate: `${interpolate(scrollX.value, [lo, index, hi], [15, 0, -15], Extrapolation.CLAMP)}deg`,
      },
    ],
  }));

  const goTo = () => {
    const kind = item.media_type === 'tv' ? 'tv' : 'movie';
    router.push(`/${kind}/${item.id}` as any);
  };

  const photo = buildImageUrl(item.poster_path ?? item.backdrop_path, 'w780');
  const title = item.title ?? item.name ?? '';
  const year = (item.release_date ?? item.first_air_date ?? '').slice(0, 4);
  const rating =
    item.vote_average != null && item.vote_average > 0
      ? item.vote_average.toFixed(1)
      : null;
  const isTV = item.media_type === 'tv';

  return (
    <Pressable onPress={goTo} style={styles.card}>
      <View style={styles.imageFrame}>
        <Animated.View style={[styles.imageInner, imageAnimStyle]}>
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={0}
              recyclingKey={`hero-img-${index}`}
              cachePolicy="memory-disk"
            />
          ) : (
            <View style={{ flex: 1, backgroundColor: palette.card }} />
          )}
        </Animated.View>

        <LinearGradient
          colors={['transparent', 'rgba(10,10,11,0.9)']}
          locations={[0.4, 1]}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.textContent}>
          {rating ? (
            <View style={styles.ratingBadge}>
              <AntDesign name="star" size={13} color={palette.star} />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          ) : null}
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.badgeRow}>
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
  card: {
    width: ITEM_W,
    height: HERO_H,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageFrame: {
    width: IMG_W,
    height: IMG_H,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  imageInner: {
    width: IMG_W,
    height: IMG_H,
  },
  textContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    gap: 10,
  },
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
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 13,
    lineHeight: 15,
    color: palette.star,
    includeFontPadding: false,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 24,
    lineHeight: 29,
    color: palette.text,
    includeFontPadding: false,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pillText: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 12,
    lineHeight: 14,
    color: 'rgba(255,255,255,0.7)',
    includeFontPadding: false,
  },
});
