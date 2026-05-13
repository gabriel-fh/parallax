import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, ExternalLinksGroup, LoadingScreen } from '@/src/shared/ui';
import { FactsTable, GallerySection } from '@/src/features/media';
import { usePersonDetail } from '@/src/data/queries';
import { calculateAge, formatDate } from '@/src/shared/lib';
import { buildPersonExternalLinks } from '@/src/features/movie/lib/externalLinks';

import { PersonHero } from './components/PersonHero';
import { PersonBiography } from './components/PersonBiography';
import { PersonCreditsRail } from './components/PersonCreditsRail';

export function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const personId = Number(id);
  const { data, isLoading, isError } = usePersonDetail(personId);

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorState />;

  const cast = data.combined_credits?.cast ?? [];
  const crew = data.combined_credits?.crew ?? [];
  const all = [...cast, ...crew];
  const movies = all.filter((c) => c.media_type === 'movie');
  const tvShows = all.filter((c) => c.media_type === 'tv');
  const age = calculateAge(data.birthday, data.deathday);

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

      <PersonCreditsRail title="Filmes" kind="movie" credits={movies as any} prefix="m" />
      <PersonCreditsRail title="Séries" kind="tv" credits={tvShows as any} prefix="t" />

      <GallerySection
        kind="person"
        id={data.id}
        allImages={data.images?.profiles ?? []}
      />

      <ExternalLinksGroup links={buildPersonExternalLinks(data.external_ids, data.homepage)} />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
