import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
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
import { EpisodeCard } from '@/src/components/media/EpisodeCard';
import { SeasonSelector } from '@/src/components/detail/SeasonSelector';

import { useTvDetail, useTvSeason } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';
import { formatDate } from '@/src/utils/formatters';
import { buildImageUrl } from '@/src/services/api/client';

export default function TvDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tvId = Number(id);
  const { data, isLoading, isError } = useTvDetail(tvId);
  const firstSeason = data?.seasons.find((s) => s.season_number > 0)?.season_number ?? 1;
  const [seasonNumber, setSeasonNumber] = useState<number>(firstSeason);
  const [seasonExpanded, setSeasonExpanded] = useState(false);
  const season = useTvSeason(tvId, data && seasonExpanded ? seasonNumber : undefined);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const creators = data.created_by.map((c) => c.name).join(', ');
  const credits = data.aggregate_credits ?? data.credits;
  const trailers = data.videos?.results.filter(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  );
  const allVideos = data.videos?.results.filter((v) => v.site === 'YouTube') ?? [];
  const providers =
    data['watch/providers']?.results?.['BR'] ?? data['watch/providers']?.results?.['US'];
  const runtime = data.episode_run_time?.[0] ? `${data.episode_run_time[0]}m` : undefined;
  const rating =
    data.content_ratings?.results?.find((r) => r.iso_3166_1 === 'BR')?.rating ??
    data.content_ratings?.results?.find((r) => r.iso_3166_1 === 'US')?.rating;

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
        type={data.type}
      />

      <OverviewBlock overview={data.overview} genres={data.genres} />

      {/* Quick stats */}
      <View style={styles.statsBar}>
        <Stat label="Temporadas" value={String(data.number_of_seasons)} />
        <Stat label="Episódios" value={String(data.number_of_episodes)} />
        <Stat label="Status" value={data.in_production ? 'Ativa' : 'Encerrada'} />
        {runtime ? <Stat label="Duração" value={runtime} /> : null}
      </View>

      {/* Next ep banner */}
      {data.next_episode_to_air ? (
        <View style={styles.nextEp}>
          <Text variant="overline">Próximo episódio</Text>
          <Text variant="h3" style={{ marginTop: 6 }}>
            S{String(data.next_episode_to_air.season_number).padStart(2, '0')}
            E{String(data.next_episode_to_air.episode_number).padStart(2, '0')} ·{' '}
            {data.next_episode_to_air.name}
          </Text>
          <Text variant="small" style={{ marginTop: 6 }}>
            {formatDate(data.next_episode_to_air.air_date)}
          </Text>
        </View>
      ) : null}

      {/* Cast */}
      <CastSection
        kind="tv"
        id={data.id}
        cast={(credits?.cast ?? []).map((c: any) => ({
          ...c,
          character: c.character ?? c.roles?.[0]?.character ?? '',
        }))}
        preview={10}
      />

      {/* Seasons */}
      <View style={{ marginTop: 36 }}>
        <SectionHeader title="Temporadas" count={`Temp. ${seasonNumber}`} />
        <SeasonSelector
          seasons={data.seasons}
          selected={seasonNumber}
          onSelect={setSeasonNumber}
        />

        <Pressable
          onPress={() => setSeasonExpanded((v) => !v)}
          style={styles.expandToggle}
        >
          <Text variant="caption" style={{ color: palette.text }}>
            {seasonExpanded ? 'Ocultar detalhes da temporada' : 'Ver detalhes da temporada'}
          </Text>
          <Feather
            name={seasonExpanded ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={palette.text}
          />
        </Pressable>

        {seasonExpanded ? (
          <View style={styles.episodes}>
            {season.isLoading ? (
              <Text
                variant="small"
                style={{ textAlign: 'center', paddingVertical: 32 }}
              >
                Carregando episódios…
              </Text>
            ) : season.data ? (
              <>
                {season.data.overview ? (
                  <Text variant="bodyMuted" style={{ marginBottom: 12 }}>
                    {season.data.overview}
                  </Text>
                ) : null}
                {season.data.episodes.map((ep) => (
                  <EpisodeCard key={ep.id} episode={ep} />
                ))}
              </>
            ) : null}
          </View>
        ) : null}
      </View>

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

      {/* Facts */}
      <FactsTable
        title="Detalhes"
        facts={[
          { label: 'Criação', value: creators },
          { label: 'Estreia', value: formatDate(data.first_air_date) },
          { label: 'Última exibição', value: formatDate(data.last_air_date) },
          { label: 'Status', value: data.status },
          { label: 'Tipo', value: data.type },
          { label: 'Idioma', value: data.original_language?.toUpperCase() },
          { label: 'País', value: data.origin_country?.join(', ') },
          { label: 'Classificação', value: rating },
          {
            label: 'Produtoras',
            value: data.production_companies.map((c) => c.name).join(', '),
          },
        ]}
      />

      {/* Networks */}
      {data.networks.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Emissoras" count={`${data.networks.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {data.networks.map((n) => (
              <View key={n.id} style={styles.companyChip}>
                {n.logo_path ? (
                  <Image
                    source={{ uri: buildImageUrl(n.logo_path, 'w300') ?? undefined }}
                    style={styles.companyLogo}
                    contentFit="contain"
                  />
                ) : (
                  <Feather name="tv" size={18} color={palette.textSecondary} />
                )}
                <Text
                  variant="small"
                  style={{ marginTop: 8, color: palette.text, textAlign: 'center' }}
                  numberOfLines={2}
                >
                  {n.name}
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
          <View style={styles.providersBox}>
            {(providers.flatrate ?? providers.rent ?? providers.buy ?? providers.free ?? [])
              .slice(0, 8)
              .map((p) => (
                <View key={p.provider_id} style={styles.providerItem}>
                  {p.logo_path ? (
                    <Image
                      source={{ uri: buildImageUrl(p.logo_path, 'w185') ?? undefined }}
                      style={styles.providerLogo}
                      contentFit="cover"
                    />
                  ) : null}
                  <Text
                    variant="small"
                    style={{ marginTop: 6, color: palette.text, textAlign: 'center' }}
                  >
                    {p.provider_name}
                  </Text>
                </View>
              ))}
          </View>
        </View>
      ) : null}

      {/* Gallery */}
      <GallerySection
        kind="tv"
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

      {/* Similar */}
      {data.similar?.results && data.similar.results.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Parecidas" />
          <HorizontalRail kind="tv" data={data.similar.results} />
        </View>
      ) : null}

      {/* Recommendations */}
      {data.recommendations?.results && data.recommendations.results.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Recomendadas" />
          <HorizontalRail kind="tv" data={data.recommendations.results} />
        </View>
      ) : null}

      {/* External */}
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

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text variant="small">{label}</Text>
      <Text
        style={{
          fontFamily: 'SpaceGrotesk_700Bold',
          fontSize: 20,
          color: palette.text,
          marginTop: 4,
        }}
      >
        {value}
      </Text>
    </View>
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
  statsBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 28,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 14,
  },
  nextEp: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  episodes: { marginTop: 20, paddingHorizontal: 20 },
  expandToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  companyChip: {
    width: 120,
    height: 110,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
  },
  companyLogo: { width: 78, height: 36 },
  providersBox: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  providerItem: { width: 64, alignItems: 'center' },
  providerLogo: { width: 52, height: 52, borderRadius: 12 },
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
