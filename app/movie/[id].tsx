import { Linking, ScrollView, StyleSheet, View, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Image } from 'expo-image';

import { Text } from '@/src/components/primitives/Text';
import { DetailHeader } from '@/src/components/detail/DetailHeader';
import { OverviewBlock } from '@/src/components/detail/OverviewBlock';
import { FactsTable } from '@/src/components/detail/FactsTable';
import { SectionHeader } from '@/src/components/media/SectionHeader';
import { HorizontalRail } from '@/src/components/media/HorizontalRail';
import { VideoCard } from '@/src/components/media/VideoCard';
import { CastSection } from '@/src/components/media/CastSection';
import { GallerySection } from '@/src/components/media/GallerySection';
import { ErrorState } from '@/src/components/media/ErrorState';

import { useMovieDetail } from '@/src/hooks/queries/useMovies';
import { palette } from '@/src/theme/tokens';
import { formatCurrency, formatDate, formatRuntime } from '@/src/utils/formatters';
import { buildImageUrl } from '@/src/services/api/client';

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movieId = Number(id);
  const { data, isLoading, isError } = useMovieDetail(movieId);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const director = data.credits?.crew.find((c) => c.job === 'Director')?.name ?? null;
  const writers = data.credits?.crew
    .filter((c) => ['Screenplay', 'Writer', 'Story', 'Author'].includes(c.job))
    .slice(0, 3)
    .map((c) => c.name)
    .join(', ');
  const cinematographer = data.credits?.crew.find(
    (c) => c.job === 'Director of Photography',
  )?.name;
  const composer = data.credits?.crew.find(
    (c) => c.job === 'Original Music Composer' || c.job === 'Music',
  )?.name;

  const providers =
    data['watch/providers']?.results?.['BR'] ?? data['watch/providers']?.results?.['US'];
  const trailers = data.videos?.results.filter(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  );
  const allVideos = data.videos?.results.filter((v) => v.site === 'YouTube') ?? [];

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

      {/* Cast */}
      <CastSection kind="movie" id={data.id} cast={data.credits?.cast ?? []} preview={10} />

      {/* Trailers */}
      {trailers && trailers.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Trailers" count={`${trailers.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {trailers.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Gallery */}
      <GallerySection
        kind="movie"
        id={data.id}
        allImages={[
          ...(data.images?.backdrops ?? []),
          ...(data.images?.posters ?? []),
          ...(data.images?.logos ?? []),
        ]}
        previewCount={6}
      />

      {/* All Videos */}
      {allVideos.length > (trailers?.length ?? 0) ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Mais vídeos" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {allVideos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Crew highlights */}
      {director || writers || cinematographer || composer ? (
        <FactsTable
          title="Equipe"
          facts={[
            { label: 'Direção', value: director },
            { label: 'Roteiro', value: writers },
            { label: 'Fotografia', value: cinematographer },
            { label: 'Trilha sonora', value: composer },
          ]}
        />
      ) : null}

      {/* Production facts */}
      <FactsTable
        title="Produção"
        facts={[
          { label: 'Estreia', value: formatDate(data.release_date) },
          { label: 'Orçamento', value: formatCurrency(data.budget) },
          { label: 'Bilheteria', value: formatCurrency(data.revenue) },
          { label: 'Idioma original', value: data.original_language?.toUpperCase() },
          {
            label: 'Países',
            value: data.production_countries.map((c) => c.name).join(', '),
          },
        ]}
      />

      {/* Production companies */}
      {data.production_companies.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Produtoras" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {data.production_companies.map((c) => (
              <View key={c.id} style={styles.logoChip}>
                <View style={styles.logoFrame}>
                  {c.logo_path ? (
                    <Image
                      source={{ uri: buildImageUrl(c.logo_path, 'w300') ?? undefined }}
                      style={styles.logoImage}
                      contentFit="contain"
                    />
                  ) : (
                    <Feather name="film" size={14} color={palette.textSecondary} />
                  )}
                </View>
                <Text style={styles.logoLabel} numberOfLines={1}>
                  {c.name}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Watch providers */}
      {providers ? (
        <View style={{ marginTop: 36, paddingHorizontal: 20 }}>
          <Text variant="h2" style={{ marginBottom: 14 }}>
            Onde assistir
          </Text>
          <View style={styles.chipWrap}>
            {(providers.flatrate ?? providers.rent ?? providers.buy ?? providers.free ?? [])
              .slice(0, 8)
              .map((p) => (
                <View key={p.provider_id} style={styles.logoChip}>
                  <View style={styles.logoFrame}>
                    {p.logo_path ? (
                      <Image
                        source={{ uri: buildImageUrl(p.logo_path, 'w185') ?? undefined }}
                        style={styles.logoImage}
                        contentFit="cover"
                      />
                    ) : (
                      <Feather name="play" size={14} color={palette.textSecondary} />
                    )}
                  </View>
                  <Text style={styles.logoLabel} numberOfLines={1}>
                    {p.provider_name}
                  </Text>
                </View>
              ))}
          </View>
        </View>
      ) : null}

      {/* External links */}
      {data.external_ids ? (
        <View style={{ marginTop: 36, paddingHorizontal: 20 }}>
          <Text variant="h2" style={{ marginBottom: 14 }}>
            Links
          </Text>
          <View style={styles.linkGrid}>
            {data.external_ids.imdb_id ? (
              <ExternalLink
                label="IMDb"
                url={`https://www.imdb.com/title/${data.external_ids.imdb_id}`}
              />
            ) : null}
            {data.homepage ? <ExternalLink label="Site oficial" url={data.homepage} /> : null}
            {data.external_ids.facebook_id ? (
              <ExternalLink
                label="Facebook"
                url={`https://facebook.com/${data.external_ids.facebook_id}`}
              />
            ) : null}
            {data.external_ids.instagram_id ? (
              <ExternalLink
                label="Instagram"
                url={`https://instagram.com/${data.external_ids.instagram_id}`}
              />
            ) : null}
            {data.external_ids.twitter_id ? (
              <ExternalLink
                label="Twitter"
                url={`https://twitter.com/${data.external_ids.twitter_id}`}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Similar */}
      {data.similar?.results && data.similar.results.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Parecidos" />
          <HorizontalRail kind="movie" data={data.similar.results} />
        </View>
      ) : null}

      {/* Recommendations */}
      {data.recommendations?.results && data.recommendations.results.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Recomendados" />
          <HorizontalRail kind="movie" data={data.recommendations.results} />
        </View>
      ) : null}

      {/* Reviews snippet */}
      {data.reviews?.results && data.reviews.results.length > 0 ? (
        <View style={{ marginTop: 36, paddingHorizontal: 20 }}>
          <Text variant="h2" style={{ marginBottom: 16 }}>
            Críticas
          </Text>
          <View style={{ gap: 12 }}>
            {data.reviews.results.slice(0, 3).map((r) => (
              <View key={r.id} style={styles.reviewBox}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}>
                    <Text variant="caption" style={{ color: palette.bg, fontSize: 11 }}>
                      {r.author.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text variant="title" style={{ fontSize: 14 }}>
                      {r.author}
                    </Text>
                    {r.author_details.rating ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <AntDesign name="star" size={11} color={palette.star} />
                        <Text variant="mono" style={{ color: palette.star, fontSize: 11 }}>
                          {r.author_details.rating.toFixed(1)} / 10
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
                <Text variant="bodyMuted" numberOfLines={5} style={{ marginTop: 10 }}>
                  {r.content}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function ExternalLink({ label, url }: { label: string; url: string }) {
  return (
    <Pressable onPress={() => Linking.openURL(url)} style={styles.externalLink}>
      <Text variant="caption" style={{ color: palette.text }}>
        {label}
      </Text>
      <Feather name="arrow-up-right" size={12} color={palette.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: palette.bg, justifyContent: 'center', alignItems: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  logoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    maxWidth: 220,
  },
  logoFrame: {
    width: 32,
    height: 32,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: { width: '100%', height: '100%' },
  logoLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    lineHeight: 14,
    color: palette.text,
    flexShrink: 1,
  },
  reviewBox: {
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    borderRadius: 12,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
