import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, ExternalLinksGroup, LoadingScreen, Section } from '@/src/shared/ui';
import { FactsTable, GallerySection, PosterRail } from '@/src/features/media';
import { formatDate, routes, useIdParam } from '@/src/shared/lib';
import type { MovieSummary, TvSummary } from '@/src/data/api/types';

import { PersonHero } from './components/PersonHero';
import { PersonBiography } from './components/PersonBiography';
import { usePersonViewModel } from './lib/usePersonViewModel';

export function PersonScreen() {
  const vm = usePersonViewModel(useIdParam());

  if (vm.loading) return <LoadingScreen />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, movies, shows, age, externalLinks } = vm;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <PersonHero
        id={data.id}
        name={data.name}
        knownForDepartment={data.known_for_department}
        profilePath={data.profile_path}
      />

      <PersonBiography text={data.biography} />

      <FactsTable
        title="Dados"
        facts={[
          { label: 'Nascimento', value: formatDate(data.birthday) },
          { label: 'Falecimento', value: data.deathday ? formatDate(data.deathday) : null },
          { label: 'Idade', value: age },
          { label: 'Local', value: data.place_of_birth },
          { label: 'Área', value: data.known_for_department },
        ]}
      />

      {movies.length > 0 ? (
        <Section
          title="Filmes"
          count={String(movies.length)}
          onSeeAll={() => router.push(routes.personMovies(data.id))}
        >
          <PosterRail kind="movie" data={movies as unknown as MovieSummary[]} />
        </Section>
      ) : null}

      {shows.length > 0 ? (
        <Section
          title="Séries"
          count={String(shows.length)}
          onSeeAll={() => router.push(routes.personTv(data.id))}
        >
          <PosterRail kind="tv" data={shows as unknown as TvSummary[]} />
        </Section>
      ) : null}

      <GallerySection
        kind="person"
        id={data.id}
        allImages={data.images?.profiles ?? []}
      />

      <ExternalLinksGroup links={externalLinks} />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
