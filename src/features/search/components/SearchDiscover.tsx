import { Section } from '@/src/shared/ui';
import { GenreChipsSection } from '@/src/features/home/components/GenreChipsSection';
import { LoaderRail, PosterRail } from '@/src/features/media';
import {
  useMovieGenres,
  useTrendingMovies,
  useTrendingTv,
  useTvGenres,
} from '@/src/data/queries';
import { AdvancedSearchCard } from './AdvancedSearchCard';

export function SearchDiscover() {
  const movieGenres = useMovieGenres();
  const tvGenres = useTvGenres();
  const trendingMovies = useTrendingMovies('day');
  const trendingTv = useTrendingTv('day');

  return (
    <>
      <AdvancedSearchCard />

      <GenreChipsSection
        title="Gêneros · Filmes"
        genres={movieGenres.data?.genres}
        kind="movie"
        max={movieGenres.data?.genres?.length}
        variant="outline"
      />
      <GenreChipsSection
        title="Gêneros · Séries"
        genres={tvGenres.data?.genres}
        kind="tv"
        max={tvGenres.data?.genres?.length}
        variant="outline"
      />

      <Section title="Filmes em alta hoje">
        {trendingMovies.isLoading ? (
          <LoaderRail />
        ) : (
          <PosterRail kind="movie" data={trendingMovies.data?.results.slice(0, 12) ?? []} />
        )}
      </Section>

      <Section title="Séries em alta hoje" spacing={32}>
        {trendingTv.isLoading ? (
          <LoaderRail />
        ) : (
          <PosterRail kind="tv" data={trendingTv.data?.results.slice(0, 12) ?? []} />
        )}
      </Section>
    </>
  );
}
