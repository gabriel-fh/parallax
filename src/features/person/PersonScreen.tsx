import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, ExternalLinksGroup, LoadingScreen } from '@/src/shared/ui';
import { FactsTable, GallerySection } from '@/src/features/media';
import { formatDate, routes, useIdParam } from '@/src/shared/lib';

import { PersonHero } from './components/PersonHero';
import { PersonBiography } from './components/PersonBiography';
import { PersonCreditsRail } from './components/PersonCreditsRail';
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

      <PersonCreditsRail
        title="Filmes"
        kind="movie"
        credits={movies}
        prefix="m"
        onSeeAll={() => router.push(routes.personMovies(data.id))}
      />
      <PersonCreditsRail
        title="Séries"
        kind="tv"
        credits={shows}
        prefix="t"
        onSeeAll={() => router.push(routes.personTv(data.id))}
      />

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
