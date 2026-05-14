import { useMemo } from 'react';
import { useMovieDetail } from '@/src/data/queries';
import { interleaveGalleryImages } from '@/src/features/gallery/lib/interleave';
import { useMediaVideos, type MediaVideos } from '@/src/features/media/lib/useMediaVideos';
import { extractMovieCrew, type MovieCrewHighlights } from './crew';
import { buildMovieExternalLinks } from './externalLinks';
import type { ExternalLinkData } from '@/src/shared/ui';
import type { ImageItem, MovieDetail } from '@/src/data/api/types';

export interface MovieViewModel {
  loading: boolean;
  error: boolean;
  data?: MovieDetail;
  crew: MovieCrewHighlights;
  videos: MediaVideos;
  galleryImages: ImageItem[];
  externalLinks: ExternalLinkData[];
}

export function useMovieViewModel(id: number): MovieViewModel {
  const query = useMovieDetail(id);
  const data = query.data;

  const videos = useMediaVideos(data?.videos);

  const crew = useMemo(() => extractMovieCrew(data?.credits), [data?.credits]);

  const galleryImages = useMemo<ImageItem[]>(
    () =>
      interleaveGalleryImages({
        posters: data?.images?.posters ?? [],
        backdrops: data?.images?.backdrops ?? [],
        logos: data?.images?.logos ?? [],
      }),
    [data?.images],
  );

  const externalLinks = useMemo(
    () => buildMovieExternalLinks(data?.external_ids, data?.homepage ?? null),
    [data?.external_ids, data?.homepage],
  );

  return {
    loading: query.isLoading,
    error: query.isError,
    data,
    crew,
    videos,
    galleryImages,
    externalLinks,
  };
}
