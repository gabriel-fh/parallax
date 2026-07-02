import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { buildImageUrl } from '@/src/data/api/client';
import { formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { WatchNowItem } from '../lib/useWatchNowViewModel';

interface Props {
  data: WatchNowItem;
}

const POSTER_W = 64;
const POSTER_H = Math.round(POSTER_W * 1.5);

/** Título da watchlist disponível nos serviços do usuário, com os logos. */
export function WatchNowRow({ data }: Props) {
  const { item, providers } = data;
  const poster = buildImageUrl(item.snapshot.posterPath, 'w300');

  const onPress = () =>
    router.push(item.kind === 'tv' ? routes.tv(item.id) : routes.movie(item.id));

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.posterFrame}>
        {poster ? (
          <Image
            source={{ uri: poster }}
            style={styles.poster}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`watch-now-${item.kind}-${item.id}`}
          />
        ) : (
          <View style={[styles.poster, styles.posterFallback]}>
            <Feather name="film" size={18} color={palette.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fonts.bodySemi,
            fontSize: 15,
            lineHeight: 19,
            color: palette.text,
            letterSpacing: -0.2,
          }}
        >
          {item.snapshot.title}
        </Text>
        <Text variant="mono" style={{ fontSize: 11, marginTop: 4 }}>
          {item.kind === 'movie' ? 'Filme' : 'Série'} · {formatYear(item.snapshot.date)}
        </Text>
      </View>

      <View style={styles.logos}>
        {providers.slice(0, 3).map((p) => (
          <Image
            key={p.provider_id}
            source={{ uri: buildImageUrl(p.logo_path, 'w92') ?? undefined }}
            style={styles.logo}
            contentFit="cover"
            accessibilityLabel={p.provider_name}
          />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    paddingVertical: spacing.row,
    paddingHorizontal: spacing.screen,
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
  body: { flex: 1 },
  logos: { flexDirection: 'row', gap: 6 },
  logo: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
