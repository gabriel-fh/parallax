import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { youtubeThumbUrl } from '@/src/data/api/client';
import { routes } from '@/src/shared/lib/routes';
import type { Video } from '@/src/data/api/types';

interface Props {
  video: Video;
  width?: number;
  mediaKind: 'movie' | 'tv';
  mediaId: number;
}

export function VideoCard({ video, width = 240, mediaKind, mediaId }: Props) {
  const height = Math.round((width * 9) / 16);
  const open = () => {
    if (video.site === 'YouTube') {
      router.push(routes.video(mediaKind, mediaId, video.key));
    }
  };
  return (
    <Pressable onPress={open} style={[styles.wrapper, { width }]}>
      <View style={[styles.frame, { width, height }]}>
        {video.site === 'YouTube' ? (
          <Image
            source={{ uri: youtubeThumbUrl(video.key) }}
            style={styles.image}
            contentFit="cover"
            transition={220}
          />
        ) : (
          <View style={[styles.image, { backgroundColor: palette.card }]} />
        )}
        <View style={styles.scrim} />
        <View style={styles.play}>
          <Feather name="play" size={16} color={palette.bg} />
        </View>
      </View>
      <Text variant="title" numberOfLines={2} style={{ marginTop: 10, fontSize: 14 }}>
        {video.name}
      </Text>
      <Text variant="small" style={{ marginTop: 2 }}>
        {video.type}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginRight: 14 },
  frame: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,10,11,0.25)' },
  play: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -18,
    marginLeft: -18,
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
