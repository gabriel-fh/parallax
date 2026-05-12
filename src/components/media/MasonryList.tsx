import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import type { ImageItem } from '@/src/services/api/types';
import { ImageViewer } from './ImageViewer';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const COLUMN_GAP = 8;
const HORIZONTAL_PADDING = 20;

// only re-render items when scroll moves more than this many px
const SCROLL_THROTTLE_PX = 120;
// buffer above/below the viewport — items in this zone get the Image,
// items outside get a lightweight placeholder
const VIEWPORT_BUFFER = SCREEN_HEIGHT * 0.8;

interface Props {
  images: ImageItem[];
  columns?: number;
  paddingHorizontal?: number;
  bottomPadding?: number;
  header?: React.ReactNode;
}

interface Placed {
  item: ImageItem;
  flatIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function MasonryList({
  images,
  columns = 2,
  paddingHorizontal = HORIZONTAL_PADDING,
  bottomPadding = 140,
  header,
}: Props) {
  const columnWidth =
    (SCREEN_WIDTH - paddingHorizontal * 2 - COLUMN_GAP * (columns - 1)) / columns;

  /* ───────── greedy shortest-column placement using TMDB aspect ratios ───────── */
  const { placed, totalHeight } = useMemo(() => {
    const colHeights = Array(columns).fill(0);
    const arr: Placed[] = [];
    images.forEach((item, flatIndex) => {
      const ratio = item.aspect_ratio || 1.5;
      const h = columnWidth / ratio;
      let target = 0;
      for (let i = 1; i < columns; i++) {
        if (colHeights[i] < colHeights[target]) target = i;
      }
      arr.push({
        item,
        flatIndex,
        x: target * (columnWidth + COLUMN_GAP),
        y: colHeights[target],
        width: columnWidth,
        height: h,
      });
      colHeights[target] += h + COLUMN_GAP;
    });
    return { placed: arr, totalHeight: Math.max(0, ...colHeights) };
  }, [images, columns, columnWidth]);

  /* ───────── viewport tracking — re-render only on meaningful scroll deltas ───────── */
  const [scrollY, setScrollY] = useState(0);
  const lastY = useRef(0);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (Math.abs(y - lastY.current) > SCROLL_THROTTLE_PX) {
      lastY.current = y;
      setScrollY(y);
    }
  }, []);

  /* ───────── viewer modal state ───────── */
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const visibleTop = scrollY - VIEWPORT_BUFFER;
  const visibleBottom = scrollY + SCREEN_HEIGHT + VIEWPORT_BUFFER;

  return (
    <>
      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        contentContainerStyle={{ paddingHorizontal, paddingBottom: bottomPadding }}
      >
        {header}
        <View style={{ height: totalHeight, position: 'relative', marginTop: 14 }}>
          {placed.map((p) => {
            const itemBottom = p.y + p.height;
            const inView = itemBottom >= visibleTop && p.y <= visibleBottom;

            return (
              <View
                key={`${p.item.file_path}-${p.flatIndex}`}
                style={{
                  position: 'absolute',
                  left: p.x,
                  top: p.y,
                  width: p.width,
                  height: p.height,
                }}
              >
                {inView ? (
                  <Pressable
                    onPress={() => setViewerIndex(p.flatIndex)}
                    style={styles.frame}
                  >
                    <Image
                      source={{ uri: buildImageUrl(p.item.file_path, 'w500') ?? undefined }}
                      style={styles.image}
                      contentFit="cover"
                      transition={200}
                      recyclingKey={p.item.file_path}
                      cachePolicy="memory-disk"
                    />
                  </Pressable>
                ) : (
                  <View style={styles.placeholder} />
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {viewerIndex !== null ? (
        <ImageViewer
          visible
          images={images}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: '100%',
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  image: { width: '100%', height: '100%' },
  placeholder: {
    width: '100%',
    height: '100%',
    borderRadius: radii.sm,
    backgroundColor: palette.card,
    opacity: 0.6,
  },
});
