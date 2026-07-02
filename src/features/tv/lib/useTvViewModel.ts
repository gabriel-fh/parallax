import { useMemo } from 'react';
import { useTvDetail } from '@/src/data/queries';
import { interleaveGalleryImages } from '@/src/features/gallery/lib/interleave';
import { useMediaVideos, type MediaVideos } from '@/src/features/media/lib/useMediaVideos';
import { buildTvExternalLinks } from '@/src/features/movie/lib/externalLinks';
import { snapshotFromTv } from '@/src/stores/library';
import { useRecordHistory } from '@/src/stores/useRecordHistory';
import type { ExternalLinkData } from '@/src/shared/ui';
import type { CastMember, Credits, ImageItem, TvDetail } from '@/src/data/api/types';

export interface TvViewModel {
  loading: boolean;
  error: boolean;
  data?: TvDetail;
  cast: CastMember[];
  videos: MediaVideos;
  galleryImages: ImageItem[];
  externalLinks: ExternalLinkData[];
  runtime?: string;
  contentRating?: string;
}

const PREFERRED_REGIONS = ['BR', 'US'] as const;

export function useTvViewModel(id: number): TvViewModel {
  const query = useTvDetail(id);
  const data = query.data;

  const credits: Credits | undefined = data?.aggregate_credits ?? data?.credits;
  const videos = useMediaVideos(data?.videos);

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
    () => buildTvExternalLinks(data?.external_ids, data?.homepage ?? null),
    [data?.external_ids, data?.homepage],
  );

  const runtime = useMemo(() => {
    const minutes = data?.episode_run_time?.[0];
    return minutes ? `${minutes}m` : undefined;
  }, [data?.episode_run_time]);

  // Histórico "vistos recentemente"
  useRecordHistory(id, 'tv', data ? snapshotFromTv(data) : undefined);

  const contentRating = useMemo(() => {
    const results = data?.content_ratings?.results;
    if (!results) return undefined;
    for (const region of PREFERRED_REGIONS) {
      const found = results.find((r) => r.iso_3166_1 === region);
      if (found) return found.rating;
    }
    return undefined;
  }, [data?.content_ratings]);

  return {
    loading: query.isLoading,
    error: query.isError,
    data,
    cast: credits?.cast ?? [],
    videos,
    galleryImages,
    externalLinks,
    runtime,
    contentRating,
  };
}
