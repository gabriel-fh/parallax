import { useMemo } from 'react';
import {
  useCompanyAlternativeNames,
  useCompanyDetail,
  useCompanyImages,
  useCompanyMovies,
  useCompanyTv,
  useMovieGenres,
  useTvGenres,
} from '@/src/data/queries';
import type { MovieSummary, TvSummary } from '@/src/data/api/types';

export interface CompanyAggregates {
  moviesTotal: number;
  tvTotal: number;
  yearRange: string;
  averageRating: number | null;
  totalVotes: number;
  topMovie: MovieSummary | null;
  topRatedMovie: MovieSummary | null;
  topTv: TvSummary | null;
  topRatedTv: TvSummary | null;
  topGenres: { id: number; name: string; count: number }[];
}

const RATING_VOTE_THRESHOLD = 50;

export function useCompanyViewModel(id: number) {
  const detail = useCompanyDetail(id);
  const altNames = useCompanyAlternativeNames(id);
  const images = useCompanyImages(id);
  const movies = useCompanyMovies(id);
  const tv = useCompanyTv(id);
  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();

  const aggregates = useMemo<CompanyAggregates>(() => {
    const moviesList = movies.data?.results ?? [];
    const tvList = tv.data?.results ?? [];

    const years: number[] = [];
    for (const m of moviesList) {
      const y = parseInt(m.release_date?.slice(0, 4) ?? '', 10);
      if (Number.isFinite(y)) years.push(y);
    }
    for (const t of tvList) {
      const y = parseInt(t.first_air_date?.slice(0, 4) ?? '', 10);
      if (Number.isFinite(y)) years.push(y);
    }
    const yearRange =
      years.length === 0
        ? '—'
        : Math.min(...years) === Math.max(...years)
          ? `${Math.min(...years)}`
          : `${Math.min(...years)} — ${Math.max(...years)}`;

    const ratedItems = [
      ...moviesList.filter((m) => m.vote_count >= RATING_VOTE_THRESHOLD && m.vote_average > 0),
      ...tvList.filter((t) => t.vote_count >= RATING_VOTE_THRESHOLD && t.vote_average > 0),
    ];
    const averageRating =
      ratedItems.length > 0
        ? ratedItems.reduce((sum, x) => sum + x.vote_average, 0) / ratedItems.length
        : null;

    const totalVotes =
      moviesList.reduce((sum, m) => sum + (m.vote_count ?? 0), 0) +
      tvList.reduce((sum, t) => sum + (t.vote_count ?? 0), 0);

    const topMovie =
      moviesList.length > 0
        ? moviesList.reduce((best, m) =>
            (m.popularity ?? 0) > (best.popularity ?? 0) ? m : best,
          )
        : null;

    const topRatedMovie =
      moviesList.filter((m) => m.vote_count >= RATING_VOTE_THRESHOLD).sort((a, b) => b.vote_average - a.vote_average)[0] ?? null;

    const topTv =
      tvList.length > 0
        ? tvList.reduce((best, t) =>
            (t.popularity ?? 0) > (best.popularity ?? 0) ? t : best,
          )
        : null;

    const topRatedTv =
      tvList.filter((t) => t.vote_count >= RATING_VOTE_THRESHOLD).sort((a, b) => b.vote_average - a.vote_average)[0] ?? null;

    /* Genre breakdown — count occurrences across movies + tv. Movie and TV
       genre IDs share namespaces but are not identical (e.g. "Action"
       differs from "Action & Adventure"); we look up each ID in the
       relevant catalog and merge by name. */
    const movieGenreMap = new Map<number, string>();
    for (const g of movieGenres.data?.genres ?? []) movieGenreMap.set(g.id, g.name);
    const tvGenreMap = new Map<number, string>();
    for (const g of tvGenres.data?.genres ?? []) tvGenreMap.set(g.id, g.name);

    const genreCounts = new Map<string, { id: number; name: string; count: number }>();
    const tally = (gid: number, name: string | undefined) => {
      if (!name) return;
      const existing = genreCounts.get(name);
      if (existing) existing.count += 1;
      else genreCounts.set(name, { id: gid, name, count: 1 });
    };
    for (const m of moviesList) for (const gid of m.genre_ids ?? []) tally(gid, movieGenreMap.get(gid));
    for (const t of tvList) for (const gid of t.genre_ids ?? []) tally(gid, tvGenreMap.get(gid));

    const topGenres = Array.from(genreCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      moviesTotal: movies.data?.total_results ?? moviesList.length,
      tvTotal: tv.data?.total_results ?? tvList.length,
      yearRange,
      averageRating,
      totalVotes,
      topMovie,
      topRatedMovie,
      topTv,
      topRatedTv,
      topGenres,
    };
  }, [movies.data, tv.data, movieGenres.data, tvGenres.data]);

  return {
    loading: detail.isLoading,
    error: detail.isError,
    data: detail.data,
    movies: movies.data?.results ?? [],
    moviesLoading: movies.isLoading,
    tv: tv.data?.results ?? [],
    tvLoading: tv.isLoading,
    alternativeNames: altNames.data?.results ?? [],
    logos: images.data?.logos ?? [],
    aggregates,
  };
}
