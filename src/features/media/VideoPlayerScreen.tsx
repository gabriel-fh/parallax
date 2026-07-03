import { useCallback } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from "expo-router/react-navigation";
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import YoutubePlayer from 'react-native-youtube-iframe';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { useVideoParams } from '@/src/shared/lib/searchParams';
import { VideoListItem } from './components/VideoListItem';
import { useVideoPlayerViewModel } from './lib/useVideoPlayerViewModel';

const { width: SCREEN_W } = Dimensions.get('window');
const PLAYER_H = Math.round((SCREEN_W * 9) / 16);

const TYPE_LABELS: Record<string, string> = {
  'Behind the Scenes': 'Bastidores',
};

const PLAYER_PARAMS = {
  color: 'white' as const,
  modestbranding: true,
  rel: false,
  iv_load_policy: 3,
  preventFullScreen: false,
};

export function VideoPlayerScreen() {
  const insets = useSafeAreaInsets();
  const { mediaKind, mediaId, key } = useVideoParams();
  const vm = useVideoPlayerViewModel(mediaKind, mediaId, key);

  // Stop and reset to 0 when navigating away from this screen
  useFocusEffect(
    useCallback(() => {
      return () => {
        vm.resetPlayer();
      };
    }, [vm.resetPlayer]),
  );

  const typeLabel = vm.currentVideo
    ? (TYPE_LABELS[vm.currentVideo.type] ?? vm.currentVideo.type)
    : '';

  const playerKey = `${vm.currentVideo?.key ?? key}-${vm.playerResetKey}`;

  return (
    <View style={styles.root}>
      <View style={[styles.statusBarFill, { height: insets.top }]} />

      <View style={styles.playerShell}>
        <YoutubePlayer
          key={playerKey}
          height={PLAYER_H}
          play={vm.playing}
          videoId={vm.currentVideo?.key ?? key}
          onChangeState={(state: string) => {
            if (state === 'ended') vm.setPlaying(false);
          }}
          initialPlayerParams={PLAYER_PARAMS}
          webViewProps={{ allowsInlineMediaPlayback: true }}
        />
      </View>

      <Pressable
        style={[styles.backBtn, { top: insets.top + 12 }]}
        onPress={() => router.back()}
        hitSlop={12}
      >
        <View style={styles.backBtnInner}>
          <Feather name="chevron-left" size={18} color={palette.text} />
        </View>
      </Pressable>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
      >
        <View style={styles.currentInfo}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{typeLabel.toUpperCase()}</Text>
          </View>
          <Text style={styles.currentTitle} numberOfLines={3}>
            {vm.currentVideo?.name ?? ''}
          </Text>
          {vm.mediaTitle ? (
            <Text style={styles.mediaTitle} numberOfLines={1}>
              {vm.mediaTitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.divider} />

        <View style={styles.playlistHeader}>
          <Text style={styles.playlistLabel}>
            PLAYLIST{vm.allVideos.length > 0 ? ` · ${vm.allVideos.length} VÍDEOS` : ''}
          </Text>
        </View>

        {vm.allVideos.map((video) => (
          <VideoListItem
            key={video.id}
            video={video}
            isActive={video.key === (vm.currentVideo?.key ?? key)}
            onPress={() => vm.selectVideo(video.key)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  statusBarFill: {
    backgroundColor: palette.surface,
  },
  playerShell: {
    width: SCREEN_W,
    backgroundColor: palette.surface,
  },
  backBtn: {
    position: 'absolute',
    left: spacing.screen,
    zIndex: 10,
  },
  backBtnInner: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(10,10,11,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  currentInfo: {
    paddingHorizontal: spacing.screen,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 8,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeBadgeText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: palette.textSecondary,
  },
  currentTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
    color: palette.text,
  },
  mediaTitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: palette.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: palette.border,
    marginHorizontal: spacing.screen,
  },
  playlistHeader: {
    paddingHorizontal: spacing.screen,
    paddingTop: 18,
    paddingBottom: 6,
  },
  playlistLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: palette.textMuted,
  },
});
