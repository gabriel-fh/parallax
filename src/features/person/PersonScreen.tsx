import { Dimensions, View } from 'react-native';
import { router } from 'expo-router';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { palette } from '@/src/shared/theme';
import { ErrorState, ExternalLinksGroup, LoadingScreen, Section } from '@/src/shared/ui';
import { FactsTable, GallerySection, ParallaxDetailLayout, PosterRail } from '@/src/features/media';
import { formatDate, getPlaceholder, routes, useIdParam } from '@/src/shared/lib';
import type { MovieSummary, TvSummary } from '@/src/data/api/types';

import { PersonHero } from './components/PersonHero';
import { PersonBiography } from './components/PersonBiography';
import { usePersonViewModel } from './lib/usePersonViewModel';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH / 0.82);

const PERSON_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.45)',
  'rgba(10,10,11,0)',
  'rgba(10,10,11,0.92)',
  palette.bg,
];
const PERSON_LOCATIONS: [number, number, number, number] = [0, 0.38, 0.88, 1];

export function PersonScreen() {
  const vm = usePersonViewModel(useIdParam());

  if (vm.loading) return <LoadingScreen variant="hero" />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, movies, shows, age, externalLinks } = vm;

  const photo = buildImageUrl(data.profile_path, heroBackdropSize);
  const placeholders = getPlaceholder('person', data.id);

  return (
    <ParallaxDetailLayout
      imageUrl={photo}
      placeholders={placeholders}
      fallbackIcon="user"
      gradient={PERSON_GRADIENT}
      gradientLocations={PERSON_LOCATIONS}
      heroHeight={HERO_HEIGHT}
      stickyBlur={28}
      title={data.name}
      heroContent={
        <PersonHero name={data.name} knownForDepartment={data.known_for_department} />
      }
      contentPaddingBottom={140}
    >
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
    </ParallaxDetailLayout>
  );
}
