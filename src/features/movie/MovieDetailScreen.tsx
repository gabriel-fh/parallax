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
  ReviewsBlock,
  SimilarRail,
  VideoRail,
  WatchProvidersBlock,
} from '@/src/features/media';
import { useMovieDetail } from '@/src/data/queries';
import { formatCurrency, formatDate, formatRuntime } from '@/src/shared/lib';
import { extractMovieCrew } from './lib/crew';
import { buildMovieExternalLinks } from './lib/externalLinks';

export function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movieId = Number(id);
  const { data, isLoading, isError } = useMovieDetail(movieId);

  if (isLoading) return <LoadingScreen />;
  if (isError || !data) return <ErrorState />;

  const crew = extractMovieCrew(data.credits);
  const allVideos = data.videos?.results.filter((v) => v.site === 'YouTube') ?? [];
  const trailers = allVideos.filter((v) => v.type === 'Trailer' || v.type === 'Teaser');
  const more = allVideos.filter((v) => !trailers.includes(v));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <DetailHeader
        id={data.id}
        kind="movie"
        title={data.title}
        originalTitle={data.original_title}
        backdropPath={data.backdrop_path}
        posterPath={data.poster_path}
        tagline={data.tagline}
        date={data.release_date}
        rating={data.vote_average}
        voteCount={data.vote_count}
        runtime={formatRuntime(data.runtime)}
        status={data.status}
      />

      <OverviewBlock overview={data.overview} genres={data.genres} />

      <CastRail kind="movie" id={data.id} cast={data.credits?.cast ?? []} />

      <VideoRail title="Trailers" videos={trailers} showCount />

      <GallerySection
        kind="movie"
        id={data.id}
        allImages={[
          ...(data.images?.backdrops ?? []),
          ...(data.images?.posters ?? []),
          ...(data.images?.logos ?? []),
        ]}
      />

      <VideoRail title="Mais vídeos" videos={more} />

      <FactsTable
        title="Equipe"
        facts={[
          { label: 'Direção', value: crew.director },
          { label: 'Roteiro', value: crew.writers },
          { label: 'Fotografia', value: crew.cinematographer },
          { label: 'Trilha sonora', value: crew.composer },
        ]}
      />

      <FactsTable
        title="Produção"
        facts={[
          { label: 'Estreia', value: formatDate(data.release_date) },
          { label: 'Orçamento', value: formatCurrency(data.budget) },
          { label: 'Bilheteria', value: formatCurrency(data.revenue) },
          { label: 'Idioma original', value: data.original_language?.toUpperCase() },
          { label: 'Países', value: data.production_countries.map((c) => c.name).join(', ') },
        ]}
      />

      <LogoChipRail title="Produtoras" items={data.production_companies} fallbackIcon="film" />

      <WatchProvidersBlock providers={data['watch/providers']} />

      <ExternalLinksGroup links={buildMovieExternalLinks(data.external_ids, data.homepage)} />

      <SimilarRail title="Parecidos" kind="movie" data={data.similar?.results ?? []} />
      <SimilarRail title="Recomendados" kind="movie" data={data.recommendations?.results ?? []} />

      <ReviewsBlock reviews={data.reviews?.results} />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
