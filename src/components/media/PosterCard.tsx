import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatYear, formatRating } from '@/src/utils/formatters';
import type { MediaKind } from '@/src/services/api/types';

interface Props {
  id: number;
  kind: MediaKind;
  title: string;
  posterPath: string | null;
  year?: string;
  rating?: number;
  rank?: number;
  width?: number;
  variant?: 'standard' | 'compact' | 'featured';
}

const BASE_WIDTH = 130;

export function PosterCard({
  id,
  kind,
  title,
  posterPath,
  year,
  rating,
  rank,
  width = 124,
}: Props) {
  const height = Math.round(width * 1.5);
  const scale = width / BASE_WIDTH;
  const titleSize = Math.round(15 * scale);
  const titleLine = Math.round(20 * scale);
  const metaSize = Math.round(11 * scale);
  const metaLine = Math.round(14 * scale);
  const rankSize = Math.round(11 * scale);
  const goTo = () => router.push(`/${kind}/${id}` as any);

  return (
    <Pressable onPress={goTo} style={({ pressed }) => [styles.wrapper, { width, opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.poster, { width, height }]}>
        {posterPath ? (
          <Image
            source={{ uri: buildImageUrl(posterPath, "w500") ?? undefined }}
            style={styles.image}
            contentFit="cover"
            transition={0}
            cachePolicy="memory-disk"
            recyclingKey={`poster-${kind}-${id}`}
          />
        ) : (
          <View style={[styles.image, styles.fallback]}>
            <Text variant="overline" style={{ color: palette.textMuted }}>
              sem pôster
            </Text>
          </View>
        )}
        {typeof rank === "number" && (
          <View style={styles.rankBadge}>
            <Text variant="mono" style={{ color: palette.text, fontSize: rankSize }}>
              {String(rank).padStart(2, "0")}
            </Text>
          </View>
        )}
      </View>
      <Text
        variant="title"
        numberOfLines={2}
        ellipsizeMode="tail"
        style={{ marginTop: 10, fontSize: titleSize, lineHeight: titleLine }}
      >
        {title}
      </Text>
      <View style={styles.metaRow}>
        <Text variant="monoSmall" style={{ fontSize: metaSize, lineHeight: metaLine }}>
          {formatYear(year)}
        </Text>
        {typeof rating === 'number' && rating > 0 && (
          <>
            <View style={styles.dot} />
            <AntDesign name="star" size={metaSize} color={palette.star} />
            <Text
              variant="mono"
              style={{ color: palette.star, fontSize: metaSize, lineHeight: metaLine }}
            >
              {formatRating(rating)}
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginRight: 14 },
  poster: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: palette.textMuted },
  rankBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
