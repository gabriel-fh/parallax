import { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { palette, radii } from '@/src/shared/theme';
import { buildImageUrl } from '@/src/data/api/client';
import type { ImageItem } from '@/src/data/api/types';
import { ImageViewer } from './ImageViewer';
import { layoutMasonry } from '../lib/masonry';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const COLUMN_GAP = 8;
const HORIZONTAL_PADDING = 20;

const SCROLL_THROTTLE_PX = 120;
const VIEWPORT_BUFFER = SCREEN_HEIGHT * 0.8;

interface Props {
  images: ImageItem[];
  columns?: number;
  paddingHorizontal?: number;
  bottomPadding?: number;
  header?: React.ReactNode;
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

  const { placed, totalHeight } = layoutMasonry(images, columns, columnWidth, COLUMN_GAP);

  const [scrollY, setScrollY] = useState(0);
  const lastY = useRef(0);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (Math.abs(y - lastY.current) > SCROLL_THROTTLE_PX) {
      lastY.current = y;
      setScrollY(y);
    }
  }, []);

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
            const inView = p.y + p.height >= visibleTop && p.y <= visibleBottom;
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
                  <Pressable onPress={() => setViewerIndex(p.flatIndex)} style={styles.frame}>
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
