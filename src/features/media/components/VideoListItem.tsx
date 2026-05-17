import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { youtubeThumbUrl } from '@/src/data/api/client';
import type { Video } from '@/src/data/api/types';

const TYPE_LABELS: Record<string, string> = {
  'Behind the Scenes': 'Bastidores',
};

const THUMB_W = 108;
const THUMB_H = Math.round((THUMB_W * 9) / 16);

interface Props {
  video: Video;
  isActive: boolean;
  onPress: () => void;
}

export function VideoListItem({ video, isActive, onPress }: Props) {
  const label = TYPE_LABELS[video.type] ?? video.type;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, isActive && styles.rowActive, pressed && styles.rowPressed]}
    >
      {isActive && <View style={styles.activeBar} />}
      <View style={[styles.thumb, isActive && styles.thumbActive]}>
        <Image
          source={{ uri: youtubeThumbUrl(video.key) }}
          style={styles.thumbImg}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.thumbScrim} />
        {isActive && (
          <View style={styles.playIcon}>
            <Feather name="play" size={10} color={palette.bg} />
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text
          variant="title"
          numberOfLines={2}
          style={[styles.title, isActive && styles.titleActive]}
        >
          {video.name}
        </Text>
        <View style={styles.badge}>
          <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>{label}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingVertical: 12,
    gap: 14,
  },
  rowActive: {
    backgroundColor: palette.card,
  },
  rowPressed: {
    opacity: 0.7,
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: palette.text,
    borderRadius: radii.xs,
  },
  thumb: {
    width: THUMB_W,
    height: THUMB_H,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
    flexShrink: 0,
  },
  thumbActive: {
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  thumbScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,10,11,0.15)',
  },
  playIcon: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -12,
    marginLeft: -12,
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
    color: palette.textSecondary,
  },
  titleActive: {
    color: palette.text,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.6,
    color: palette.textMuted,
  },
  badgeTextActive: {
    color: palette.textSecondary,
  },
});
