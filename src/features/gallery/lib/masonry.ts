import type { ImageItem } from '@/src/data/api/types';

export interface PlacedImage {
  item: ImageItem;
  flatIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MasonryLayout {
  placed: PlacedImage[];
  totalHeight: number;
}

/**
 * Greedy shortest-column placement using the image's aspect ratio.
 */
export function layoutMasonry(
  images: ImageItem[],
  columns: number,
  columnWidth: number,
  gap: number,
): MasonryLayout {
  const heights = Array(columns).fill(0);
  const placed: PlacedImage[] = [];
  images.forEach((item, flatIndex) => {
    const ratio = item.aspect_ratio || 1.5;
    const h = columnWidth / ratio;
    let target = 0;
    for (let i = 1; i < columns; i++) {
      if (heights[i] < heights[target]) target = i;
    }
    placed.push({
      item,
      flatIndex,
      x: target * (columnWidth + gap),
      y: heights[target],
      width: columnWidth,
      height: h,
    });
    heights[target] += h + gap;
  });
  return { placed, totalHeight: Math.max(0, ...heights) };
}
