import { useMemo } from 'react';
import { useLibraryEntries, useMovieGenres, useTvGenres } from '@/src/data/queries';
import { type LibraryEntry } from '@/src/stores/library';

export interface WrappedViewModel {
  hasData: boolean;
  totalWatched: number;
  movieCount: number;
  showCount: number;
  hoursLabel: string;
  topGenre: { name: string; count: number } | null;
  bestRated: LibraryEntry | null;
  averageRating: string | null;
  favoriteDecade: string | null;
  busiestMonth: string | null;
}

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const topOf = <K,>(counts: Map<K, number>): [K, number] | null => {
  let best: [K, number] | null = null;
  for (const pair of counts.entries()) {
    if (!best || pair[1] > best[1]) best = pair;
  }
  return best;
};

/** Números da jornada do usuário, derivados da biblioteca local. */
export function useWrappedViewModel(): WrappedViewModel {
  const { entries } = useLibraryEntries();
  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();

  return useMemo<WrappedViewModel>(() => {
    const watched = entries.filter((e) => e.watched);
    const movieCount = watched.filter((e) => e.kind === 'movie').length;

    const minutes = watched.reduce((sum, e) => sum + (e.snapshot.runtimeMinutes ?? 0), 0);
    const hours = minutes / 60;
    const hoursLabel =
      hours >= 10 ? `${Math.round(hours)}h` : `${hours.toFixed(hours > 0 ? 1 : 0)}h`;

    // Gênero mais assistido
    const genreNames = new Map<number, string>();
    for (const g of movieGenres.data?.genres ?? []) genreNames.set(g.id, g.name);
    for (const g of tvGenres.data?.genres ?? [])
      if (!genreNames.has(g.id)) genreNames.set(g.id, g.name);

    const genreCounts = new Map<number, number>();
    for (const entry of watched) {
      for (const id of entry.snapshot.genreIds ?? []) {
        if (genreNames.has(id)) genreCounts.set(id, (genreCounts.get(id) ?? 0) + 1);
      }
    }
    const topGenreEntry = topOf(genreCounts);
    const topGenre = topGenreEntry
      ? { name: genreNames.get(topGenreEntry[0])!, count: topGenreEntry[1] }
      : null;

    // Melhor avaliado pelo usuário
    const rated = watched.filter((e) => e.rating !== undefined);
    const bestRated =
      rated.length > 0
        ? rated.reduce((best, e) => ((e.rating ?? 0) > (best.rating ?? 0) ? e : best))
        : null;
    const averageRating =
      rated.length > 0
        ? (
            rated.reduce((sum, e) => sum + (e.rating ?? 0), 0) / rated.length / 2
          ).toFixed(1)
        : null;

    // Década favorita (pela data de lançamento)
    const decadeCounts = new Map<number, number>();
    for (const entry of watched) {
      const year = Number(entry.snapshot.date?.slice(0, 4));
      if (!Number.isNaN(year) && year > 1900) {
        const decade = Math.floor(year / 10) * 10;
        decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1);
      }
    }
    const topDecade = topOf(decadeCounts);
    const favoriteDecade = topDecade ? `anos ${String(topDecade[0]).slice(2)}` : null;

    // Mês com mais títulos assistidos
    const monthCounts = new Map<number, number>();
    for (const entry of watched) {
      if (!entry.watchedAt) continue;
      const month = new Date(entry.watchedAt).getMonth();
      monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
    }
    const topMonth = topOf(monthCounts);
    const busiestMonth = topMonth && topMonth[1] > 1 ? MONTHS[topMonth[0]] : null;

    return {
      hasData: watched.length > 0,
      totalWatched: watched.length,
      movieCount,
      showCount: watched.length - movieCount,
      hoursLabel,
      topGenre,
      bestRated,
      averageRating,
      favoriteDecade,
      busiestMonth,
    };
  }, [entries, movieGenres.data, tvGenres.data]);
}
