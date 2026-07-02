import { View } from "react-native";

import { FilmSagaSection } from "@/src/features/collection";
import {
    CastRail,
    FactsTable,
    GallerySection,
    LogoChipRail,
    OverviewBlock,
    ParallaxDetailLayout,
    ReviewsBlock,
    SimilarRail,
    VideoRail,
    WatchProvidersBlock,
} from "@/src/features/media";
import { formatCurrency, formatDate, formatRuntime, routes, useIdParam } from "@/src/shared/lib";
import { router } from "expo-router";
import { ErrorState, ExternalLinksGroup, LoadingScreen } from "@/src/shared/ui";
import { useMovieViewModel } from "./lib/useMovieViewModel";

export function MovieDetailScreen() {
  const vm = useMovieViewModel(useIdParam());

  if (vm.loading) return <LoadingScreen />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, crew, videos, galleryImages, externalLinks, certification } = vm;

  return (
    <ParallaxDetailLayout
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
      genreIds={data.genres.map((g) => g.id)}
      runtimeMinutes={data.runtime ?? undefined}
      contentPaddingBottom={140}
    >
      <OverviewBlock overview={data.overview} genres={data.genres} kind="movie" />

      <CastRail kind="movie" id={data.id} cast={data.credits?.cast ?? []} />

      {data.belongs_to_collection ? <FilmSagaSection collection={data.belongs_to_collection} /> : null}

      <VideoRail title="Trailers" videos={videos.trailers} showCount mediaKind="movie" mediaId={data.id} />

      <GallerySection kind="movie" id={data.id} allImages={galleryImages} />

      <VideoRail title="Mais vídeos" videos={videos.clips} mediaKind="movie" mediaId={data.id} />

      <FactsTable
        title="Equipe"
        facts={[
          { label: "Direção", value: crew.director },
          { label: "Roteiro", value: crew.writers },
          { label: "Fotografia", value: crew.cinematographer },
          { label: "Trilha sonora", value: crew.composer },
        ]}
      />

      <FactsTable
        title="Produção"
        facts={[
          { label: "Estreia", value: formatDate(data.release_date) },
          { label: "Orçamento", value: formatCurrency(data.budget) },
          { label: "Bilheteria", value: formatCurrency(data.revenue) },
          { label: "Idioma original", value: data.original_language?.toUpperCase() },
          { label: "Classificação", value: certification },
          { label: "Países", value: data.production_countries.map((c) => c.name).join(", ") },
        ]}
      />

      <LogoChipRail
        title="Produtoras"
        items={data.production_companies}
        fallbackIcon="film"
        onItemPress={(c) => router.push(routes.company(c.id))}
      />

      <WatchProvidersBlock providers={data["watch/providers"]} />

      <ExternalLinksGroup links={externalLinks} />

      <SimilarRail title="Parecidos" kind="movie" data={data.similar?.results ?? []} />
      <SimilarRail title="Recomendados" kind="movie" data={data.recommendations?.results ?? []} />

      <ReviewsBlock reviews={data.reviews?.results} />

      <View style={{ height: 40 }} />
    </ParallaxDetailLayout>
  );
}
