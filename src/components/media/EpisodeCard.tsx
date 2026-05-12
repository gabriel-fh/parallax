import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatDate, formatRating, formatRuntime } from '@/src/utils/formatters';
import type { EpisodeSummary } from '@/src/services/api/types';

interface Props {
  episode: EpisodeSummary;
}

export function EpisodeCard({ episode }: Props) {
  const still = buildImageUrl(episode.still_path, 'w500');
  return (
    <View style={styles.wrapper}>
      <View style={styles.thumb}>
        {still ? (
          <Image source={{ uri: still }} style={styles.image} contentFit="cover" transition={220} />
        ) : (
          <View style={[styles.image, { backgroundColor: palette.card }]} />
        )}
      </View>

      <View style={styles.body}>
        <Text variant="mono" style={{ color: palette.textMuted, fontSize: 11 }}>
          ep {String(episode.episode_number).padStart(2, '0')}
        </Text>
        <Text variant="h3" numberOfLines={2} style={{ marginTop: 4 }}>
          {episode.name || `Episódio ${episode.episode_number}`}
        </Text>
        <View style={styles.metaRow}>
          <Text variant="small">{formatDate(episode.air_date)}</Text>
          {episode.runtime ? (
            <>
              <View style={styles.dot} />
              <Text variant="small">{formatRuntime(episode.runtime)}</Text>
            </>
          ) : null}
          {episode.vote_average > 0 ? (
            <>
              <View style={styles.dot} />
              <AntDesign name="star" size={12} color={palette.star} />
              <Text variant="small" style={{ color: palette.star }}>
                {formatRating(episode.vote_average)}
              </Text>
            </>
          ) : null}
        </View>
        {episode.overview ? (
          <Text variant="bodyMuted" numberOfLines={2} style={{ marginTop: 10 }}>
            {episode.overview}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 16,
    flexDirection: 'row',
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  thumb: {
    width: 120,
    height: 70,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  image: { width: '100%', height: '100%' },
  body: { flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  dot: { width: 2, height: 2, borderRadius: 2, backgroundColor: palette.textMuted },
});
