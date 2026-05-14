import type { ImageItem } from '@/src/data/api/types';

export interface GalleryBuckets {
  posters: ImageItem[];
  backdrops: ImageItem[];
  logos: ImageItem[];
  profiles: ImageItem[];
}

/**
 * Round-robin merge across the image buckets in a fixed order so the
 * "all" view interleaves posters / backdrops / logos / profiles instead of
 * showing them in three solid blocks. Deterministic — same input always
 * produces the same sequence, which lets the movie/tv preview match the
 * order shown in the full gallery screen.
 */
export function interleaveGalleryImages({
  posters,
  backdrops,
  logos,
  profiles,
}: Partial<GalleryBuckets>): ImageItem[] {
  const order: ImageItem[][] = [
    posters ?? [],
    backdrops ?? [],
    logos ?? [],
    profiles ?? [],
  ];
  const maxLen = Math.max(0, ...order.map((b) => b.length));
  const out: ImageItem[] = [];
  for (let i = 0; i < maxLen; i++) {
    for (const bucket of order) {
      if (i < bucket.length) out.push(bucket[i]);
    }
  }
  return out;
}
