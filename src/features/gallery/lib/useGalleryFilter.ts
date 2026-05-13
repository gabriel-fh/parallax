import { useMemo, useState } from 'react';
import type { ImageItem } from '@/src/data/api/types';

export type GalleryFilter = 'all' | 'backdrops' | 'posters' | 'logos' | 'profiles';

export interface ImageBuckets {
  backdrops: ImageItem[];
  posters: ImageItem[];
  logos: ImageItem[];
  profiles: ImageItem[];
}

export interface FilterOption {
  value: GalleryFilter;
  label: string;
  count: number;
}

export function useGalleryFilter(buckets: ImageBuckets) {
  const [filter, setFilter] = useState<GalleryFilter>('all');

  const flatAll = useMemo(
    () => [...buckets.backdrops, ...buckets.posters, ...buckets.logos, ...buckets.profiles],
    [buckets],
  );

  const visible = useMemo(() => {
    switch (filter) {
      case 'backdrops':
        return buckets.backdrops;
      case 'posters':
        return buckets.posters;
      case 'logos':
        return buckets.logos;
      case 'profiles':
        return buckets.profiles;
      default:
        return flatAll;
    }
  }, [filter, buckets, flatAll]);

  const options: FilterOption[] = useMemo(
    () =>
      (
        [
          { value: 'all', label: 'Tudo', count: flatAll.length },
          { value: 'backdrops', label: 'Cenas', count: buckets.backdrops.length },
          { value: 'posters', label: 'Pôsteres', count: buckets.posters.length },
          { value: 'logos', label: 'Logos', count: buckets.logos.length },
          { value: 'profiles', label: 'Perfis', count: buckets.profiles.length },
        ] as FilterOption[]
      ).filter((f) => f.count > 0),
    [buckets, flatAll],
  );

  return { filter, setFilter, visible, options, flatAll };
}
