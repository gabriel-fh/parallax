import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/src/components/primitives/Text';
import { ErrorState } from '@/src/components/media/ErrorState';
import { EpisodeCard } from '@/src/components/media/EpisodeCard';
import { CastCard } from '@/src/components/media/CastCard';
import { SectionHeader } from '@/src/components/media/SectionHeader';

import { useTvSeason, useTvDetail } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatDate } from '@/src/utils/formatters';

export default function SeasonScreen() {
  const insets = useSafeAreaInsets();
  const { tvId, seasonNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);
  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);

  if (season.isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (season.isError || !season.data) return <ErrorState />;

  const poster = buildImageUrl(season.data.poster_path ?? tv.data?.backdrop_path, 'w780');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroWrap}>
        {poster ? (
          <Image source={{ uri: poster }} style={styles.heroImg} contentFit="cover" />
        ) : (
          <View style={[styles.heroImg, { backgroundColor: palette.card }]} />
        )}
        <LinearGradient
          colors={['rgba(10,10,11,0.5)', 'rgba(10,10,11,0)', 'rgba(10,10,11,0.92)', palette.bg]}
          locations={[0, 0.35, 0.88, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn}>
            <Feather name="arrow-left" size={18} color={palette.text} />
          </Pressable>
        </View>

        <View style={styles.heroBottom}>
          <Text variant="small">Temporada {seasonNum}</Text>
          <Text variant="display" style={{ marginTop: 4 }}>
            {season.data.name}
          </Text>
          <Text variant="small" style={{ marginTop: 8 }}>
            {formatDate(season.data.air_date)} · {season.data.episodes.length} episódios
          </Text>
        </View>
      </View>

      {season.data.overview ? (
        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <Text variant="body" style={{ color: palette.textSecondary }}>
            {season.data.overview}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: 24, paddingHorizontal: 20 }}>
        <Text variant="h2" style={{ marginBottom: 8 }}>
          Episódios
        </Text>
        {season.data.episodes.map((ep) => (
          <EpisodeCard key={ep.id} episode={ep} />
        ))}
      </View>

      {season.data.credits?.cast && season.data.credits.cast.length > 0 ? (
        <View style={{ marginTop: 32 }}>
          <SectionHeader title="Elenco" count={`${season.data.credits.cast.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {season.data.credits.cast.slice(0, 24).map((c) => (
              <View
                key={`${c.name}-${c.id}-${c.character ?? ''}`}
                style={{ marginRight: 14 }}
              >
                <CastCard
                  id={c.id}
                  name={c.name}
                  role={c.character ?? ''}
                  profilePath={c.profile_path}
                  size={110}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' },
  heroWrap: { width: '100%', aspectRatio: 0.85 },
  heroImg: { width: '100%', height: '100%' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 20 },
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
  heroBottom: { position: 'absolute', bottom: 28, left: 20, right: 20 },
});
