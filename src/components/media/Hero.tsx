import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from 'expo-router';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatRating, formatYear } from '@/src/utils/formatters';
import type { MediaKind } from '@/src/services/api/types';

const { width: WIDTH } = Dimensions.get('window');
const CARD_WIDTH = WIDTH - 40;
const CARD_HEIGHT = Math.round(CARD_WIDTH * 1.25);

interface Props {
  id: number;
  kind: MediaKind;
  title: string;
  backdropPath: string | null;
  posterPath: string | null;
  overview: string;
  date?: string;
  rating?: number;
  index: number;
  total: number;
}

export function Hero({
  id,
  kind,
  title,
  backdropPath,
  posterPath,
  date,
  rating,
}: Props) {
  const bg = buildImageUrl(posterPath ?? backdropPath, 'w780');
  const goTo = () => router.push(`/${kind}/${id}` as any);

  return (
    <View style={styles.outer}>
      <Pressable onPress={goTo} style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}>
        {bg ? (
          <Image source={{ uri: bg }} style={styles.image} contentFit="cover" transition={350} />
        ) : (
          <View style={[styles.image, { backgroundColor: palette.card }]} />
        )}
        <LinearGradient
          colors={['rgba(10,10,11,0)', 'rgba(10,10,11,0.2)', 'rgba(10,10,11,0.9)']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.kindPill}>
          <Text variant="caption" style={{ color: palette.text, fontSize: 11 }}>
            {kind === 'movie' ? 'Filme' : 'Série'}
          </Text>
        </View>

        <View style={styles.bottom}>
          <Text
            numberOfLines={2}
            style={{
              fontFamily: 'SpaceGrotesk_700Bold',
              fontSize: 30,
              lineHeight: 34,
              color: palette.text,
              letterSpacing: -0.8,
            }}
          >
            {title}
          </Text>
          <View style={styles.metaRow}>
            {date ? <Text variant="mono">{formatYear(date)}</Text> : null}
            {typeof rating === 'number' && rating > 0 ? (
              <>
                <View style={styles.dot} />
                <AntDesign name="star" size={12} color={palette.star} />
                <Text variant="mono" style={{ color: palette.star }}>
                  {formatRating(rating)}
                </Text>
              </>
            ) : null}
            <View style={{ flex: 1 }} />
            <View style={styles.arrow}>
              <Feather name="arrow-up-right" size={14} color={palette.text} />
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { width: WIDTH, paddingHorizontal: 20 },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  image: { width: '100%', height: '100%' },
  kindPill: {
    position: 'absolute',
    top: 16,
    left: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(10,10,11,0.6)',
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  bottom: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 22,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  dot: { width: 3, height: 3, borderRadius: 3, backgroundColor: palette.textMuted },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
