/**
 * Typed wrappers around `useLocalSearchParams` for each known route schema.
 *
 * Centralising these prevents the `Number(useLocalSearchParams().id)` pattern
 * from being scattered across screens.
 */
import { useLocalSearchParams } from 'expo-router';

export function useIdParam(): number {
  const { id } = useLocalSearchParams<{ id: string }>();
  return Number(id);
}

export function useSeasonParams(): { tvId: number; seasonNumber: number } {
  const { tvId, seasonNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
  }>();
  return { tvId: Number(tvId), seasonNumber: Number(seasonNumber) };
}

export function useEpisodeParams(): {
  tvId: number;
  seasonNumber: number;
  episodeNumber: number;
} {
  const { tvId, seasonNumber, episodeNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
    episodeNumber: string;
  }>();
  return {
    tvId: Number(tvId),
    seasonNumber: Number(seasonNumber),
    episodeNumber: Number(episodeNumber),
  };
}

export function useKindIdParams<K extends string>(): { kind: K; id: number } {
  const { kind, id } = useLocalSearchParams<{ kind: K; id: string }>();
  return { kind, id: Number(id) };
}

export function useVideoParams(): { mediaKind: 'movie' | 'tv'; mediaId: number; key: string } {
  const { mediaKind, mediaId, key } = useLocalSearchParams<{
    mediaKind: string;
    mediaId: string;
    key: string;
  }>();
  return { mediaKind: mediaKind as 'movie' | 'tv', mediaId: Number(mediaId), key };
}
