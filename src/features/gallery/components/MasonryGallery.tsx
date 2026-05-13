import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { palette, radii } from '@/src/shared/theme';
import { buildImageUrl } from '@/src/data/api/client';
import type { ImageItem } from '@/src/data/api/types';
import { ImageViewer } from './ImageViewer';

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const COLUMN_GAP = 8;
const HORIZONTAL_PADDING = 20;
const COLUMNS = 2;
const COLUMN_WIDTH =
  (WINDOW_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;

interface Props {
  images: ImageItem[];
  /** Full image pool the viewer should browse (defaults to the rendered slice). */
  allImages?: ImageItem[];
  max?: number;
  columns?: number;
  columnWidth?: number;
  paddingHorizontal?: number;
}

interface Cell {
  item: ImageItem;
  height: number;
}

export function MasonryGallery({
  images,
  allImages,
  max,
  columns = COLUMNS,
  columnWidth = COLUMN_WIDTH,
  paddingHorizontal = HORIZONTAL_PADDING,
}: Props) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const items = typeof max === 'number' ? images.slice(0, max) : images;
  const viewerSource = allImages ?? items;

  const cols = useMemo<Cell[][]>(() => {
    const heights = Array(columns).fill(0);
    const acc: Cell[][] = Array.from({ length: columns }, () => []);
    items.forEach((item) => {
      const ratio = item.aspect_ratio || 1.5;
      const height = columnWidth / ratio;
      const target = heights.indexOf(Math.min(...heights));
      acc[target].push({ item, height });
      heights[target] += height + COLUMN_GAP;
    });
    return acc;
  }, [items, columns, columnWidth]);

  const open = (item: ImageItem) => {
    const i = viewerSource.findIndex((x) => x.file_path === item.file_path);
    setViewerIndex(i >= 0 ? i : 0);
  };

  return (
    <>
      <View style={[styles.wrap, { paddingHorizontal }]}>
        {cols.map((col, ci) => (
          <View
            key={`col-${ci}`}
            style={{ width: columnWidth, marginLeft: ci === 0 ? 0 : COLUMN_GAP }}
          >
            {col.map(({ item, height }) => (
              <Pressable
                key={item.file_path}
                onPress={() => open(item)}
                style={{ marginBottom: COLUMN_GAP }}
              >
                <View style={[styles.frame, { height }]}>
                  <Image
                    source={{ uri: buildImageUrl(item.file_path, 'w500') ?? undefined }}
                    style={styles.image}
                    contentFit="cover"
                    transition={250}
                  />
                </View>
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      {viewerIndex !== null ? (
        <ImageViewer
          visible
          images={viewerSource}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row' },
  frame: {
    width: '100%',
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  image: { width: '100%', height: '100%' },
});
