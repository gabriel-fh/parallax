import { useMemo } from 'react';
import { useMovieDetail } from '@/src/data/queries';
import { interleaveGalleryImages } from '@/src/features/gallery/lib/interleave';
import { useMediaVideos, type MediaVideos } from '@/src/features/media/lib/useMediaVideos';
import { snapshotFromMovie } from '@/src/stores/library';
import { useRecordHistory } from '@/src/stores/useRecordHistory';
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
  certification?: string;
}

const PREFERRED_REGIONS = ['BR', 'US'] as const;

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

  // Histórico "vistos recentemente"
  useRecordHistory(id, 'movie', data ? snapshotFromMovie(data) : undefined);

  const certification = useMemo(() => {
    const results = data?.release_dates?.results;
    if (!results) return undefined;
    for (const region of PREFERRED_REGIONS) {
      const found = results
        .find((r) => r.iso_3166_1 === region)
        ?.release_dates.find((d) => d.certification);
      if (found) return found.certification;
    }
    return undefined;
  }, [data?.release_dates]);

  return {
    loading: query.isLoading,
    error: query.isError,
    data,
    crew,
    videos,
    galleryImages,
    externalLinks,
    certification,
  };
}
