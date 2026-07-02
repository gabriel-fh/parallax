import { View } from 'react-native';
import { router } from 'expo-router';

import { ErrorState, ExternalLinksGroup, LoadingScreen } from '@/src/shared/ui';
import { formatDate, routes, useIdParam } from '@/src/shared/lib';
import {
  CastRail,
  FactsTable,
  GallerySection,
  LogoChipRail,
  OverviewBlock,
  ParallaxDetailLayout,
  SimilarRail,
  VideoRail,
  WatchProvidersBlock,
} from '@/src/features/media';
import { TvQuickStats } from './components/TvQuickStats';
import { NextEpisodeBanner } from './components/NextEpisodeBanner';
import { SeasonsSection } from './components/SeasonsSection';
import { useTvViewModel } from './lib/useTvViewModel';

export function TvDetailScreen() {
  const tvId = useIdParam();
  const vm = useTvViewModel(tvId);

  if (vm.loading) return <LoadingScreen />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, cast, videos, galleryImages, externalLinks, runtime, contentRating } = vm;

  return (
    <ParallaxDetailLayout
      id={data.id}
      kind="tv"
      title={data.name}
      originalTitle={data.original_name}
      backdropPath={data.backdrop_path}
      posterPath={data.poster_path}
      tagline={data.tagline}
      date={data.first_air_date}
      rating={data.vote_average}
      voteCount={data.vote_count}
      runtime={`${data.number_of_episodes}`}
      status={data.status}
      genreIds={data.genres.map((g) => g.id)}
      runtimeMinutes={
        data.episode_run_time?.[0]
          ? data.episode_run_time[0] * data.number_of_episodes
          : undefined
      }
      contentPaddingBottom={140}
    >
      <OverviewBlock overview={data.overview} genres={data.genres} kind="tv" />

      <View style={{ marginTop: 28 }}>
        <TvQuickStats tv={data} runtime={runtime} />
      </View>

      {data.next_episode_to_air ? <NextEpisodeBanner episode={data.next_episode_to_air} /> : null}

      <CastRail kind="tv" id={data.id} cast={cast} />

      <SeasonsSection tvId={tvId} seasons={data.seasons} />

      <VideoRail title="Trailers" videos={videos.trailers} showCount mediaKind="tv" mediaId={data.id} />

      <GallerySection kind="tv" id={data.id} allImages={galleryImages} />

      <VideoRail title="Mais vídeos" videos={videos.clips} mediaKind="tv" mediaId={data.id} />

      <FactsTable
        title="Detalhes"
        facts={[
          { label: 'Criação', value: data.created_by.map((c) => c.name).join(', ') },
          { label: 'Estreia', value: formatDate(data.first_air_date) },
          { label: 'Última exibição', value: formatDate(data.last_air_date) },
          { label: 'Status', value: data.status },
          { label: 'Tipo', value: data.type },
          { label: 'Idioma', value: data.original_language?.toUpperCase() },
          { label: 'País', value: data.origin_country?.join(', ') },
          { label: 'Classificação', value: contentRating },
          { label: 'Produtoras', value: data.production_companies.map((c) => c.name).join(', ') },
        ]}
      />

      <LogoChipRail title="Emissoras" items={data.networks} fallbackIcon="tv" />

      <LogoChipRail
        title="Produtoras"
        items={data.production_companies}
        fallbackIcon="film"
        onItemPress={(c) => router.push(routes.company(c.id))}
      />

      <WatchProvidersBlock providers={data['watch/providers']} />

      <ExternalLinksGroup links={externalLinks} />

      <SimilarRail title="Parecidas" kind="tv" data={data.similar?.results ?? []} />
      <SimilarRail title="Recomendadas" kind="tv" data={data.recommendations?.results ?? []} />

      <View style={{ height: 40 }} />
    </ParallaxDetailLayout>
  );
}
