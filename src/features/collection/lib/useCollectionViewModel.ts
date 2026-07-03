import { useCallback, useMemo } from 'react';
import { useCollection, useLibraryEntries, useLibraryMutations } from '@/src/data/queries';
import { snapshotFromMovieSummary } from '@/src/stores/library';
import { useAuthGate } from '@/src/stores/authGate';
import type { CollectionDetail, MovieSummary } from '@/src/data/api/types';

export interface CollectionAggregates {
  count: number;
  yearRange: string;
  averageRating: number | null;
  totalVotes: number;
}

export interface CollectionProgress {
  watchedCount: number;
  /** 0–1, quanto da coleção já foi assistido. */
  ratio: number;
  isWatched: (movieId: number) => boolean;
  toggleWatched: (movie: MovieSummary) => void;
}

export interface CollectionViewModel {
  loading: boolean;
  error: boolean;
  data?: CollectionDetail;
  chronological: MovieSummary[];
  aggregates: CollectionAggregates;
  progress: CollectionProgress;
}

export function useCollectionViewModel(id: number): CollectionViewModel {
  const query = useCollection(id);
  const data = query.data;

  const chronological = useMemo<MovieSummary[]>(() => {
    if (!data?.parts) return [];
    return [...data.parts].sort((a, b) => {
      const ay = a.release_date ?? '';
      const by = b.release_date ?? '';
      if (!ay && !by) return 0;
      if (!ay) return 1;
      if (!by) return -1;
      return ay.localeCompare(by);
    });
  }, [data]);

  const aggregates = useMemo<CollectionAggregates>(() => {
    if (chronological.length === 0) {
      return { count: 0, yearRange: '—', averageRating: null, totalVotes: 0 };
    }
    const years = chronological
      .map((m) => m.release_date?.slice(0, 4))
      .filter((y): y is string => Boolean(y))
      .map((y) => Number(y))
      .filter((n) => !Number.isNaN(n));
    const yearRange =
      years.length === 0
        ? '—'
        : Math.min(...years) === Math.max(...years)
        ? `${Math.min(...years)}`
        : `${Math.min(...years)} — ${Math.max(...years)}`;

    const rated = chronological.filter((m) => m.vote_average > 0);
    const averageRating =
      rated.length > 0
        ? rated.reduce((sum, m) => sum + m.vote_average, 0) / rated.length
        : null;

    const totalVotes = chronological.reduce((sum, m) => sum + (m.vote_count ?? 0), 0);

    return {
      count: chronological.length,
      yearRange,
      averageRating,
      totalVotes,
    };
  }, [chronological]);

  const { entries } = useLibraryEntries();
  const { toggle, isSignedIn } = useLibraryMutations();
  const openAuthGate = useAuthGate((s) => s.open);

  const watchedIds = useMemo(
    () => new Set(entries.filter((e) => e.kind === 'movie' && e.watched).map((e) => e.id)),
    [entries],
  );

  const isWatched = useCallback((movieId: number) => watchedIds.has(movieId), [watchedIds]);

  const toggleWatched = useCallback(
    (movie: MovieSummary) => {
      if (!isSignedIn) {
        openAuthGate();
        return;
      }
      toggle({
        tmdbId: movie.id,
        kind: 'movie',
        snapshot: snapshotFromMovieSummary(movie),
        toggle: 'watched',
      });
    },
    [toggle, isSignedIn, openAuthGate],
  );

  const watchedCount = chronological.filter((m) => watchedIds.has(m.id)).length;

  const progress: CollectionProgress = {
    watchedCount,
    ratio: chronological.length > 0 ? watchedCount / chronological.length : 0,
    isWatched,
    toggleWatched,
  };

  return {
    loading: query.isLoading,
    error: query.isError,
    data,
    chronological,
    aggregates,
    progress,
  };
}
