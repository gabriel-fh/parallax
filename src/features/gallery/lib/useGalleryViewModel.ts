import { useMemo } from 'react';
import { useMovieDetail, usePersonDetail, useTvDetail } from '@/src/data/queries';
import {
  useGalleryFilter,
  type FilterOption,
  type GalleryFilter,
  type ImageBuckets,
} from './useGalleryFilter';
import type { ImageItem } from '@/src/data/api/types';

export type GalleryKind = 'movie' | 'tv' | 'person';

export interface GalleryViewModel {
  loading: boolean;
  error: boolean;
  title: string;
  filter: GalleryFilter;
  setFilter: (f: GalleryFilter) => void;
  visible: ImageItem[];
  options: FilterOption[];
}

export function useGalleryViewModel(kind: GalleryKind, id: number): GalleryViewModel {
  const movie = useMovieDetail(kind === 'movie' ? id : undefined);
  const tv = useTvDetail(kind === 'tv' ? id : undefined);
  const person = usePersonDetail(kind === 'person' ? id : undefined);

  const images =
    kind === 'movie'
      ? movie.data?.images
      : kind === 'tv'
        ? tv.data?.images
        : person.data?.images;

  const loading =
    kind === 'movie' ? movie.isLoading : kind === 'tv' ? tv.isLoading : person.isLoading;
  const error =
    kind === 'movie' ? movie.isError : kind === 'tv' ? tv.isError : person.isError;

  const title =
    kind === 'movie'
      ? (movie.data?.title ?? '')
      : kind === 'tv'
        ? (tv.data?.name ?? '')
        : (person.data?.name ?? '');

  const buckets: ImageBuckets = useMemo(
    () => ({
      backdrops: (images as { backdrops?: ImageItem[] } | undefined)?.backdrops ?? [],
      posters: (images as { posters?: ImageItem[] } | undefined)?.posters ?? [],
      logos: (images as { logos?: ImageItem[] } | undefined)?.logos ?? [],
      profiles: (images as { profiles?: ImageItem[] } | undefined)?.profiles ?? [],
    }),
    [images],
  );

  const { filter, setFilter, visible, options } = useGalleryFilter(buckets);

  return { loading, error, title, filter, setFilter, visible, options };
}
