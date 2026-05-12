import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import type { ImageItem } from '@/src/services/api/types';
import { ImageViewer } from './ImageViewer';

const { width: WINDOW_WIDTH } = Dimensions.get('window');
const COLUMN_GAP = 8;
const HORIZONTAL_PADDING = 20;
const COLUMNS = 2;
const COLUMN_WIDTH =
  (WINDOW_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;

interface Props {
  images: ImageItem[];
  /** All images available for the full viewer/screen */
  allImages?: ImageItem[];
  max?: number;
  columns?: number;
  columnWidth?: number;
  paddingHorizontal?: number;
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

  const layout = useMemo(() => {
    const heights = Array(columns).fill(0);
    const cols: { item: ImageItem; height: number; originalIndex: number }[][] = Array.from(
      { length: columns },
      () => [],
    );
    items.forEach((item, idx) => {
      const ratio = item.aspect_ratio || 1.5;
      const height = columnWidth / ratio;
      const target = heights.indexOf(Math.min(...heights));
      cols[target].push({ item, height, originalIndex: idx });
      heights[target] += height + COLUMN_GAP;
    });
    return cols;
  }, [items, columns, columnWidth]);

  const openViewer = (item: ImageItem) => {
    const idxInSource = viewerSource.findIndex((i) => i.file_path === item.file_path);
    setViewerIndex(idxInSource >= 0 ? idxInSource : 0);
  };

  return (
    <>
      <View style={[styles.wrapper, { paddingHorizontal }]}>
        {layout.map((col, ci) => (
          <View
            key={`col-${ci}`}
            style={{ width: columnWidth, marginLeft: ci === 0 ? 0 : COLUMN_GAP }}
          >
            {col.map(({ item, height }) => (
              <Pressable
                key={item.file_path}
                onPress={() => openViewer(item)}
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
  wrapper: { flexDirection: 'row' },
  frame: {
    width: '100%',
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  image: { width: '100%', height: '100%' },
});

// also export the legacy named export used elsewhere
export { ImageViewer } from './ImageViewer';

// expose used util tokens for layout consumers (keeps tree-shake clean)
export const MASONRY_HORIZONTAL_PADDING = HORIZONTAL_PADDING;
export const MASONRY_COLUMN_GAP = COLUMN_GAP;

// quiet "palette unused" warning when nothing renders
void palette.bg;
