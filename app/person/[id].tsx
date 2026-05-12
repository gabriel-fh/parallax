import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/src/components/primitives/Text';
import { ErrorState } from '@/src/components/media/ErrorState';
import { SectionHeader } from '@/src/components/media/SectionHeader';
import { GallerySection } from '@/src/components/media/GallerySection';
import { PosterCard } from '@/src/components/media/PosterCard';
import { FactsTable } from '@/src/components/detail/FactsTable';

import { usePersonDetail } from '@/src/hooks/queries/usePerson';
import { palette } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatDate } from '@/src/utils/formatters';

export default function PersonScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const personId = Number(id);
  const { data, isLoading, isError } = usePersonDetail(personId);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const profile = buildImageUrl(data.profile_path, 'w780');
  const cast = data.combined_credits?.cast ?? [];
  const crew = data.combined_credits?.crew ?? [];
  const all = [...cast, ...crew];
  const movies = all.filter((c) => c.media_type === 'movie');
  const tvShows = all.filter((c) => c.media_type === 'tv');
  const ageOrLifespan = (() => {
    if (!data.birthday) return null;
    const birth = new Date(data.birthday);
    const end = data.deathday ? new Date(data.deathday) : new Date();
    const years = Math.floor((end.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
    return `${years} anos`;
  })();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.portraitWrap}>
        {profile ? (
          <Image source={{ uri: profile }} style={styles.portrait} contentFit="cover" transition={350} />
        ) : (
          <View style={[styles.portrait, { backgroundColor: palette.card }]} />
        )}
        <LinearGradient
          colors={['rgba(10,10,11,0.5)', 'rgba(10,10,11,0)', 'rgba(10,10,11,0.92)', palette.bg]}
          locations={[0, 0.4, 0.88, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn}>
            <Feather name="arrow-left" size={18} color={palette.text} />
          </Pressable>
        </View>
        <View style={styles.identity}>
          <Text variant="small">{data.known_for_department}</Text>
          <Text variant="displayHuge" style={{ marginTop: 6 }}>
            {data.name}
          </Text>
        </View>
      </View>

      {data.biography ? (
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text variant="h2" style={{ marginBottom: 12 }}>
            Biografia
          </Text>
          <Text variant="body" style={{ color: palette.textSecondary, lineHeight: 24 }}>
            {data.biography}
          </Text>
        </View>
      ) : null}

      <FactsTable
        title="Dados"
        facts={[
          { label: 'Nascimento', value: formatDate(data.birthday) },
          { label: 'Falecimento', value: data.deathday ? formatDate(data.deathday) : null },
          { label: 'Idade', value: ageOrLifespan },
          { label: 'Local', value: data.place_of_birth },
          { label: 'Área', value: data.known_for_department },
        ]}
      />

      {movies.length > 0 ? (
        <View style={{ marginTop: 36 }}>
          <SectionHeader title="Filmes" count={`${movies.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {movies.slice(0, 30).map((m: any) => (
              <PosterCard
                key={`m-${m.id}-${m.credit_id ?? Math.random()}`}
                id={m.id}
                kind="movie"
                title={m.title}
                posterPath={m.poster_path}
                year={m.release_date}
                rating={m.vote_average}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {tvShows.length > 0 ? (
        <View style={{ marginTop: 32 }}>
          <SectionHeader title="Séries" count={`${tvShows.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {tvShows.slice(0, 30).map((m: any) => (
              <PosterCard
                key={`t-${m.id}-${m.credit_id ?? Math.random()}`}
                id={m.id}
                kind="tv"
                title={m.name}
                posterPath={m.poster_path}
                year={m.first_air_date}
                rating={m.vote_average}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <GallerySection
        kind="person"
        id={data.id}
        allImages={data.images?.profiles ?? []}
        previewCount={6}
      />

      {data.external_ids ? (
        <View style={{ marginTop: 36, paddingHorizontal: 20 }}>
          <Text variant="h2" style={{ marginBottom: 14 }}>
            Links
          </Text>
          <View style={styles.linkGrid}>
            {data.external_ids.imdb_id ? (
              <ExternalLink
                label="IMDb"
                url={`https://www.imdb.com/name/${data.external_ids.imdb_id}`}
              />
            ) : null}
            {data.homepage ? <ExternalLink label="Site" url={data.homepage} /> : null}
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
            {data.external_ids.facebook_id ? (
              <ExternalLink
                label="Facebook"
                url={`https://facebook.com/${data.external_ids.facebook_id}`}
              />
            ) : null}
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
  portraitWrap: { width: '100%', aspectRatio: 0.82, position: 'relative' },
  portrait: { width: '100%', height: '100%' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(19,19,22,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  identity: { position: 'absolute', bottom: 28, left: 20, right: 20 },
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
