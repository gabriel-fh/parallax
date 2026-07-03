import { Section } from '@/src/shared/ui';
import { LoaderRail, PosterRail } from '@/src/features/media';
import { useTrendingMovies, useTrendingTv } from '@/src/data/queries';
import { AdvancedSearchCard } from './AdvancedSearchCard';
import { GenreExplorer } from './GenreExplorer';

export function SearchDiscover() {
  const trendingMovies = useTrendingMovies('day');
  const trendingTv = useTrendingTv('day');

  return (
    <>
      <AdvancedSearchCard />

      <GenreExplorer />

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
