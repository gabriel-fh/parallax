import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { useCollection } from '@/src/data/queries';
import type { BelongsToCollection } from '@/src/data/api/types';

interface Props {
  collection: BelongsToCollection;
}

const BANNER_HEIGHT = 168;
const POSTER_WIDTH = 64;
const POSTER_HEIGHT = Math.round(POSTER_WIDTH * 1.5);

export function CollectionBanner({ collection }: Props) {
  /* Light prefetch — gives us the chronology + count without blocking render. */
  const { data } = useCollection(collection.id);

  const partsCount = data?.parts?.length;
  const previewPosters = (data?.parts ?? [])
    .slice()
    .sort((a, b) => (a.release_date ?? '').localeCompare(b.release_date ?? ''))
    .filter((p) => p.poster_path)
    .slice(0, 3);

  const bg = buildImageUrl(collection.backdrop_path ?? collection.poster_path, heroBackdropSize);

  return (
    <Animated.View
      entering={FadeInDown.duration(420)}
      style={styles.outer}
    >
      <Pressable
        onPress={() => router.push(routes.collection(collection.id))}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
      >
        {bg ? (
          <Image
            source={{ uri: bg }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`collection-bg-${collection.id}`}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.card }]} />
        )}

        {/* Horizontal gradient — dark on left for text, fades to reveal posters on right */}
        <LinearGradient
          colors={['rgba(10,10,11,0.96)', 'rgba(10,10,11,0.65)', 'rgba(10,10,11,0.35)']}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Vertical fade so the top edge softens the photo */}
        <LinearGradient
          colors={['rgba(10,10,11,0.35)', 'rgba(10,10,11,0)', 'rgba(10,10,11,0.4)']}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Layered poster fan on the right edge */}
        {previewPosters.length > 0 ? (
          <View pointerEvents="none" style={styles.fan}>
            {previewPosters.map((p, i) => {
              const rotate = (i - 1) * 7;
              return (
                <Image
                  key={p.id}
                  source={{ uri: buildImageUrl(p.poster_path, 'w300') ?? undefined }}
                  style={[
                    styles.fanPoster,
                    {
                      right: i * 18,
                      bottom: 12 + i * 4,
                      transform: [{ rotate: `${rotate}deg` }],
                      zIndex: previewPosters.length - i,
                    },
                  ]}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  recyclingKey={`collection-fan-${collection.id}-${p.id}`}
                />
              );
            })}
          </View>
        ) : null}

        {/* Foreground content */}
        <View style={styles.content}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowMark} />
            <Text
              style={{
                fontFamily: fonts.monoMedium,
                fontSize: 10,
                letterSpacing: 1.6,
                color: palette.textSecondary,
              }}
            >
              COLEÇÃO
            </Text>
          </View>

          <Text
            numberOfLines={2}
            style={{
              fontFamily: fonts.bodyBold,
              fontSize: 22,
              lineHeight: 26,
              letterSpacing: -0.4,
              color: palette.text,
              marginTop: 8,
            }}
          >
            {collection.name.replace(/Collection$/i, 'Coleção').trim()}
          </Text>

          <View style={styles.metaRow}>
            {partsCount ? (
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {partsCount} filmes
              </Text>
            ) : (
              <View style={styles.metaSkeleton} />
            )}
            <View style={styles.cta}>
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 12,
                  color: palette.text,
                }}
              >
                Explorar saga
              </Text>
              <Feather name="arrow-right" size={14} color={palette.text} />
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  card: {
    height: BANNER_HEIGHT,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.card,
  },
  content: {
    flex: 1,
    padding: 18,
    justifyContent: 'space-between',
    maxWidth: '70%',
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrowMark: {
    width: 18,
    height: 1,
    backgroundColor: palette.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaSkeleton: {
    width: 60,
    height: 12,
    borderRadius: 2,
    backgroundColor: palette.cardRaised,
  },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fan: {
    position: 'absolute',
    right: 18,
    bottom: 0,
    top: 0,
    width: POSTER_WIDTH + 40,
  },
  fanPoster: {
    position: 'absolute',
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
