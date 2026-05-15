import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import type { TrendingItem } from '@/src/data/api/types';

import { HeroSlide } from './HeroSlide';

const { width: W, height: H } = Dimensions.get('window');
const ITEM_W = W;
const SPACING = 20;
const IMG_W = ITEM_W - SPACING * 2;
const IMG_H = Math.round(H * 0.75) - SPACING * 2;
export const HERO_H = Math.round(H * 0.75);

const AUTOPLAY_MS = 3500;
const START = 1;

interface Props {
  items: TrendingItem[];
}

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
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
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
      if (page > 0 && page < rightClone) currentPage.value = page;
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
        <HeroSlide
          key={`hero-${index}`}
          item={item}
          index={index}
          scrollX={scrollX}
          itemWidth={ITEM_W}
          imageWidth={IMG_W}
          imageHeight={IMG_H}
          heroHeight={HERO_H}
        />
      ))}
    </Animated.ScrollView>
  );
}
