import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { youtubeThumbUrl } from '@/src/services/api/client';
import type { Video } from '@/src/services/api/types';

interface Props {
  video: Video;
  width?: number;
}

export function VideoCard({ video, width = 240 }: Props) {
  const height = Math.round((width * 9) / 16);
  const open = () => {
    if (video.site === 'YouTube') Linking.openURL(`https://youtu.be/${video.key}`);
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
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,10,11,0.25)',
  },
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
