import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { palette, radii } from '@/src/shared/theme';
import { Text, RatingBadge, MetaDot } from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { formatDate, formatRuntime, padTwo } from '@/src/shared/lib';
import type { EpisodeSummary } from '@/src/data/api/types';

interface Props {
  episode: EpisodeSummary;
  onPress?: () => void;
}

export function EpisodeCard({ episode, onPress }: Props) {
  const still = buildImageUrl(episode.still_path, 'w500');
  const Container = onPress ? Pressable : View;

  return (
    <Container
      onPress={onPress as any}
      style={({ pressed }: { pressed: boolean }) => [
        styles.wrapper,
        onPress && pressed && { opacity: 0.7 },
      ]}
    >
      <View style={styles.thumb}>
        {still ? (
          <Image
            source={{ uri: still }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`ep-${episode.id}`}
          />
        ) : (
          <View style={[styles.image, styles.stillFallback]}>
            <Feather name="tv" size={20} color={palette.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.header}>
          <Text variant="mono" style={{ color: palette.textMuted, fontSize: 11 }}>
            ep {padTwo(episode.episode_number)}
          </Text>
          {onPress ? (
            <Feather name="arrow-up-right" size={14} color={palette.textSecondary} />
          ) : null}
        </View>
        <Text variant="h3" numberOfLines={2} style={{ marginTop: 4 }}>
          {episode.name || `Episódio ${episode.episode_number}`}
        </Text>
        <View style={styles.meta}>
          <Text variant="small">{formatDate(episode.air_date)}</Text>
          {episode.runtime ? (
            <>
              <MetaDot size={2} />
              <Text variant="small">{formatRuntime(episode.runtime)}</Text>
            </>
          ) : null}
          {episode.vote_average > 0 ? (
            <>
              <MetaDot size={2} />
              <RatingBadge rating={episode.vote_average} iconSize={12} />
            </>
          ) : null}
        </View>
        {episode.overview ? (
          <Text variant="bodyMuted" numberOfLines={2} style={{ marginTop: 10 }}>
            {episode.overview}
          </Text>
        ) : null}
      </View>
    </Container>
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
  stillFallback: { backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
});
