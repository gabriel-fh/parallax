import { Dimensions, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { fonts, palette, radii } from '@/src/shared/theme';
import {
  BackButton,
  IconButton,
  MetaDot,
  RatingBadge,
  Stat,
  Text,
} from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { useBookmark } from '@/src/stores/useBookmark';
import { formatYear, getPlaceholder, resolveHeroImage } from '@/src/shared/lib';
import type { MediaKind } from '@/src/data/api/types';
import { HeroBackdrop } from './HeroBackdrop';

const { width: WIDTH } = Dimensions.get('window');
const BACKDROP_HEIGHT = Math.round(WIDTH * 0.62);
const POSTER_WIDTH = 112;
const POSTER_HEIGHT = Math.round(POSTER_WIDTH * 1.5);
const POSTER_OVERLAP = 64;

const DETAIL_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.45)',
  'rgba(10,10,11,0)',
  'rgba(10,10,11,0.85)',
  palette.bg,
];
const DETAIL_LOCATIONS: [number, number, number, number] = [0, 0.4, 0.9, 1];

interface Props {
  id: number;
  kind: MediaKind;
  title: string;
  originalTitle?: string;
  backdropPath: string | null;
  posterPath: string | null;
  tagline?: string;
  date?: string;
  rating?: number;
  voteCount?: number;
  runtime?: string;
  status?: string;
}

export function DetailHeader({
  id,
  kind,
  title,
  originalTitle,
  backdropPath,
  posterPath,
  tagline,
  date,
  rating,
  voteCount,
  runtime,
  status,
}: Props) {
  const insets = useSafeAreaInsets();
  const [bookmarked, toggleBookmark] = useBookmark(id, kind);

  const bg = buildImageUrl(backdropPath ?? posterPath, 'w780');
  const poster = buildImageUrl(posterPath, 'w500');
  const cachedFromCard = getPlaceholder(kind, id);
  const posterImage = resolveHeroImage(kind, id, poster);

  return (
    <View>
      <View style={{ width: WIDTH, height: BACKDROP_HEIGHT }}>
        <HeroBackdrop
          imageUrl={bg}
          placeholderUrls={cachedFromCard}
          fallbackIcon="film"
          gradient={DETAIL_GRADIENT}
          locations={DETAIL_LOCATIONS}
        />
      </View>

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <BackButton variant="translucent" />
        <IconButton
          icon="bookmark"
          iconSize={16}
          active={bookmarked}
          onPress={toggleBookmark}
          accessibilityLabel={bookmarked ? 'Remover dos salvos' : 'Salvar'}
        />
      </View>

      <Animated.View
        entering={FadeInDown.delay(80).duration(420)}
        style={[styles.titleRow, { marginTop: -POSTER_OVERLAP }]}
      >
        <View style={styles.posterFrame}>
          {poster ? (
            <Image
              source={{ uri: poster }}
              placeholder={posterImage.placeholder}
              placeholderContentFit="cover"
              style={styles.poster}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={`detail-poster-${kind}-${id}`}
              transition={posterImage.transition}
            />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Feather name="film" size={32} color={palette.textMuted} />
            </View>
          )}
        </View>

        <View style={styles.titleBlock}>
          <View>
            <Text variant="small" style={{ color: palette.textSecondary }}>
              {kind === 'movie' ? 'Filme' : 'Série'}
            </Text>
            <Text
              numberOfLines={3}
              style={{
                fontFamily: fonts.bodyBold,
                fontSize: 26,
                lineHeight: 30,
                color: palette.text,
                letterSpacing: -0.6,
                marginTop: 4,
              }}
            >
              {title}
            </Text>
            {originalTitle && originalTitle !== title ? (
              <Text variant="small" style={{ marginTop: 4 }} numberOfLines={1}>
                {originalTitle}
              </Text>
            ) : null}
          </View>

          <View style={styles.meta}>
            {date ? (
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {formatYear(date)}
              </Text>
            ) : null}
            {runtime ? (
              <>
                <MetaDot />
                <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                  {runtime}
                </Text>
              </>
            ) : null}
            {rating && rating > 0 ? (
              <>
                <MetaDot />
                <RatingBadge rating={rating} />
              </>
            ) : null}
          </View>
        </View>
      </Animated.View>

      {tagline || voteCount || status ? (
        <View style={styles.lower}>
          {tagline ? (
            <Text
              italic
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 16,
                lineHeight: 22,
                color: palette.textSecondary,
              }}
            >
              “{tagline}”
            </Text>
          ) : null}

          {voteCount || status ? (
            <View style={styles.secondary}>
              {voteCount ? (
                <Stat
                  label="Avaliações"
                  value={voteCount > 999 ? `${Math.round(voteCount / 1000)}K` : String(voteCount)}
                  size="sm"
                />
              ) : null}
              {status ? <Stat label="Status" value={status} size="sm" /> : null}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  titleRow: { flexDirection: 'row', alignItems: 'stretch', paddingHorizontal: 20, gap: 14 },
  posterFrame: {
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  titleBlock: {
    flex: 1,
    minHeight: POSTER_HEIGHT,
    justifyContent: 'flex-end',
    paddingTop: POSTER_OVERLAP,
    paddingBottom: 4,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  lower: { paddingHorizontal: 20, marginTop: 24, gap: 18 },
  secondary: { flexDirection: 'row', gap: 28 },
});
