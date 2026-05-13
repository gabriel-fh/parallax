import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, ExternalLinksGroup, LoadingScreen } from '@/src/shared/ui';
import {
  CastRail,
  DetailHeader,
  FactsTable,
  GallerySection,
  LogoChipRail,
  OverviewBlock,
  SimilarRail,
  VideoRail,
  WatchProvidersBlock,
} from '@/src/features/media';
import { useTvDetail } from '@/src/data/queries';
import { formatDate } from '@/src/shared/lib';
import { buildTvExternalLinks } from '@/src/features/movie/lib/externalLinks';
import { TvQuickStats } from './components/TvQuickStats';
import { NextEpisodeBanner } from './components/NextEpisodeBanner';
import { SeasonsSection } from './components/SeasonsSection';

export function TvDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tvId = Number(id);
  const { data, isLoading, isError } = useTvDetail(tvId);

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorState />;

  const credits = data.aggregate_credits ?? data.credits;
  const allVideos = data.videos?.results.filter((v) => v.site === 'YouTube') ?? [];
  const trailers = allVideos.filter((v) => v.type === 'Trailer' || v.type === 'Teaser');
  const more = allVideos.filter((v) => !trailers.includes(v));
  const runtime = data.episode_run_time?.[0] ? `${data.episode_run_time[0]}m` : undefined;
  const contentRating =
    data.content_ratings?.results.find((r) => r.iso_3166_1 === 'BR')?.rating ??
    data.content_ratings?.results.find((r) => r.iso_3166_1 === 'US')?.rating;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <DetailHeader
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
      />

      <OverviewBlock overview={data.overview} genres={data.genres} />

      <View style={{ marginTop: 28 }}>
        <TvQuickStats tv={data} runtime={runtime} />
      </View>

      {data.next_episode_to_air ? <NextEpisodeBanner episode={data.next_episode_to_air} /> : null}

      <CastRail kind="tv" id={data.id} cast={credits?.cast ?? []} />

      <SeasonsSection tvId={tvId} seasons={data.seasons} />

      <VideoRail title="Trailers" videos={trailers} showCount />

      <GallerySection
        kind="tv"
        id={data.id}
        allImages={[
          ...(data.images?.backdrops ?? []),
          ...(data.images?.posters ?? []),
          ...(data.images?.logos ?? []),
        ]}
      />

      <VideoRail title="Mais vídeos" videos={more} />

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

      <WatchProvidersBlock providers={data['watch/providers']} />

      <ExternalLinksGroup links={buildTvExternalLinks(data.external_ids, data.homepage)} />

      <SimilarRail title="Parecidas" kind="tv" data={data.similar?.results ?? []} />
      <SimilarRail title="Recomendadas" kind="tv" data={data.recommendations?.results ?? []} />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
