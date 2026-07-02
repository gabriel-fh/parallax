import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { buildImageUrl } from '@/src/data/api/client';
import { formatRelativeTime, formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { LibraryListItem } from '../lib/useLibraryViewModel';

interface Props {
  items: LibraryListItem[];
}

const POSTER_W = 52;
const POSTER_H = Math.round(POSTER_W * 1.5);

/** Histórico de visualização em linhas compactas com tempo relativo. */
export function HistoryList({ items }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80)} style={styles.list}>
      {items.map((item) => {
        const poster = buildImageUrl(item.snapshot.posterPath, 'w185');
        return (
          <Pressable
            key={`${item.kind}-${item.id}`}
            onPress={() =>
              router.push(item.kind === 'tv' ? routes.tv(item.id) : routes.movie(item.id))
            }
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.posterFrame}>
              {poster ? (
                <Image
                  source={{ uri: poster }}
                  style={styles.poster}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  recyclingKey={`history-${item.kind}-${item.id}`}
                />
              ) : (
                <View style={[styles.poster, styles.posterFallback]}>
                  <Feather name="film" size={16} color={palette.textMuted} />
                </View>
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.title}>
                {item.snapshot.title}
              </Text>
              <Text variant="monoSmall" style={{ marginTop: 3 }}>
                {item.kind === 'movie' ? 'Filme' : 'Série'} · {formatYear(item.snapshot.date)}
              </Text>
            </View>

            <Text variant="monoSmall" style={{ color: palette.textMuted }}>
              {formatRelativeTime(item.timestamp)}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: spacing.gap },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    paddingHorizontal: spacing.screen,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    lineHeight: 18,
    color: palette.text,
    letterSpacing: -0.2,
  },
});
