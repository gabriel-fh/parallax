import { useState, useCallback } from 'react';
import { useMovieDetail } from '@/src/data/queries/movies';
import { useTvDetail } from '@/src/data/queries/tv';
import { useMediaVideos } from './useMediaVideos';
import type { Video } from '@/src/data/api/types';

export interface VideoPlayerViewModel {
  loading: boolean;
  error: boolean;
  mediaTitle: string;
  currentVideo: Video | undefined;
  allVideos: Video[];
  playing: boolean;
  playerResetKey: number;
  setPlaying: (v: boolean) => void;
  selectVideo: (key: string) => void;
  resetPlayer: () => void;
}

export function useVideoPlayerViewModel(
  mediaKind: 'movie' | 'tv',
  mediaId: number,
  initialKey: string,
): VideoPlayerViewModel {
  const movieQuery = useMovieDetail(mediaKind === 'movie' ? mediaId : undefined);
  const tvQuery = useTvDetail(mediaKind === 'tv' ? mediaId : undefined);

  const isMovie = mediaKind === 'movie';
  const loading = isMovie ? movieQuery.isLoading : tvQuery.isLoading;
  const error = isMovie ? movieQuery.isError : tvQuery.isError;
  const rawVideos = isMovie ? movieQuery.data?.videos : tvQuery.data?.videos;
  const mediaTitle = isMovie
    ? (movieQuery.data?.title ?? '')
    : (tvQuery.data?.name ?? '');

  const { all } = useMediaVideos(rawVideos);

  const [currentKey, setCurrentKey] = useState(initialKey);
  const [playing, setPlaying] = useState(true);
  const [playerResetKey, setPlayerResetKey] = useState(0);

  const currentVideo = all.find((v) => v.key === currentKey) ?? all[0];

  const selectVideo = useCallback((key: string) => {
    setCurrentKey(key);
    setPlaying(true);
  }, []);

  // Stops playback and remounts the player from 0 — used when navigating away
  const resetPlayer = useCallback(() => {
    setPlaying(false);
    setPlayerResetKey((k) => k + 1);
  }, []);

  return {
    loading,
    error,
    mediaTitle,
    currentVideo,
    allVideos: all,
    playing,
    playerResetKey,
    setPlaying,
    selectVideo,
    resetPlayer,
  };
}
