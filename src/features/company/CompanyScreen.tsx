import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { InlineOverview, PosterRail } from '@/src/features/media';
import { formatRating, formatVotes, routes, useIdParam } from '@/src/shared/lib';
import { palette } from '@/src/shared/theme';
import {
  ErrorState,
  ExternalLinksGroup,
  LoadingScreen,
  Section,
  StatGrid,
  type StatGridItem,
} from '@/src/shared/ui';

import { CompanyAlternativeNames } from './components/CompanyAlternativeNames';
import { CompanyGenres } from './components/CompanyGenres';
import { CompanyHero } from './components/CompanyHero';
import { CompanyHighlights } from './components/CompanyHighlights';
import { CompanyLogosRail } from './components/CompanyLogosRail';
import { useCompanyViewModel } from './lib/useCompanyViewModel';

export function CompanyScreen() {
  const vm = useCompanyViewModel(useIdParam());

  if (vm.loading) return <LoadingScreen variant="hero" />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, movies, tv, alternativeNames, logos, aggregates } = vm;

  const stats: StatGridItem[] = [
    { label: 'Filmes', value: aggregates.moviesTotal > 0 ? String(aggregates.moviesTotal) : '—' },
    { label: 'Séries', value: aggregates.tvTotal > 0 ? String(aggregates.tvTotal) : '—' },
    { label: 'Atividade', value: aggregates.yearRange },
    {
      label: 'Nota média',
      value: aggregates.averageRating ? `★ ${formatRating(aggregates.averageRating)}` : '—',
    },
    {
      label: 'Avaliações',
      value: aggregates.totalVotes > 0 ? formatVotes(aggregates.totalVotes) : '—',
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <CompanyHero data={data} />

      <InlineOverview text={data.description} />

      <StatGrid items={stats} />

      <CompanyHighlights
        highlights={[
          aggregates.topMovie
            ? { label: 'Filme mais popular', kind: 'movie' as const, item: aggregates.topMovie }
            : null,
          aggregates.topRatedMovie && aggregates.topRatedMovie.id !== aggregates.topMovie?.id
            ? {
                label: 'Filme mais bem avaliado',
                kind: 'movie' as const,
                item: aggregates.topRatedMovie,
              }
            : null,
          aggregates.topTv
            ? { label: 'Série mais popular', kind: 'tv' as const, item: aggregates.topTv }
            : null,
          aggregates.topRatedTv && aggregates.topRatedTv.id !== aggregates.topTv?.id
            ? {
                label: 'Série mais bem avaliada',
                kind: 'tv' as const,
                item: aggregates.topRatedTv,
              }
            : null,
        ].filter((h): h is NonNullable<typeof h> => h !== null)}
      />

      <CompanyGenres items={aggregates.topGenres} />

      {movies.length > 0 ? (
        <Section
          title="Filmes"
          count={aggregates.moviesTotal ? String(aggregates.moviesTotal) : undefined}
          onSeeAll={
            aggregates.moviesTotal > movies.length
              ? () => router.push(routes.companyMovies(data.id))
              : undefined
          }
        >
          <PosterRail kind="movie" data={movies} />
        </Section>
      ) : null}

      {tv.length > 0 ? (
        <Section
          title="Séries"
          count={aggregates.tvTotal ? String(aggregates.tvTotal) : undefined}
          onSeeAll={
            aggregates.tvTotal > tv.length
              ? () => router.push(routes.companyTv(data.id))
              : undefined
          }
        >
          <PosterRail kind="tv" data={tv} />
        </Section>
      ) : null}

      <CompanyAlternativeNames items={alternativeNames} />

      <CompanyLogosRail logos={logos} />

      {data.homepage ? (
        <ExternalLinksGroup links={[{ label: 'Site oficial', url: data.homepage }]} />
      ) : null}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
