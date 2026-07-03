import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { EpisodeCard } from '@/src/features/media';
import { padTwo, prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import type { EpisodeSummary } from '@/src/data/api/types';

interface Props {
  tvId: number;
  seasonNumber: number;
  episodes: EpisodeSummary[];
}

export function EpisodeList({ tvId, seasonNumber, episodes }: Props) {
  const goToEpisode = (ep: EpisodeSummary) => {
    const small = buildImageUrl(ep.still_path, 'w500');
    rememberPlaceholder(
      'episode',
      `${tvId}-${seasonNumber}-${ep.episode_number}`,
      small,
    );
    prefetchImages([small, buildImageUrl(ep.still_path, heroBackdropSize)]);
    router.push(routes.episode(tvId, seasonNumber, ep.episode_number));
  };

  return (
    <View style={{ marginTop: 44 }}>
      <View style={styles.header}>
        <Text variant="overline">Episódios</Text>
        <Text style={styles.count}>{padTwo(episodes.length)}</Text>
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        {episodes.map((ep) => (
          <EpisodeCard key={ep.id} episode={ep} onPress={() => goToEpisode(ep)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  count: {
    fontFamily: fonts.monoMedium,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1.6,
    color: palette.text,
    includeFontPadding: false,
  },
});
