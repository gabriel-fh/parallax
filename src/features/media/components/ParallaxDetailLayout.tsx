import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette, radii } from '@/src/shared/theme';
import { BackButton, Crumb, IconButton, MetaDot, RatingBadge, Stat, Text } from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { formatYear, getPlaceholder, resolveHeroImage } from '@/src/shared/lib';
import { useBookmark } from '@/src/stores/useBookmark';
import type { MediaKind } from '@/src/data/api/types';

const { width: WIDTH } = Dimensions.get('window');
const DEFAULT_BACKDROP_HEIGHT = Math.round(WIDTH * 0.62);
const POSTER_WIDTH = 112;
const POSTER_HEIGHT = Math.round(POSTER_WIDTH * 1.5);
const POSTER_OVERLAP = 64;
const PARALLAX_FACTOR = 0.28;
const STICKY_CONTENT_H = 52;

const DEFAULT_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.35)',
  'rgba(10,10,11,0)',
  'rgba(10,10,11,0.88)',
  palette.bg,
];
const DEFAULT_LOCATIONS: [number, number, number, number] = [0, 0.35, 0.88, 1];

export interface ParallaxDetailLayoutProps {
  title: string;
  children: React.ReactNode;

  // Movie/TV mode — provide these for poster layout + bookmark
  id?: number;
  kind?: MediaKind;
  backdropPath?: string | null;
  posterPath?: string | null;
  originalTitle?: string;
  tagline?: string;
  date?: string;
  rating?: number;
  voteCount?: number;
  runtime?: string;
  status?: string;

  // Hero mode — provide these for season/episode/collection layout
  imageUrl?: string | null;
  placeholders?: string[];
  fallbackIcon?: React.ComponentProps<typeof Feather>['name'];
  heroHeight?: number;
  crumb?: string;
  heroContent?: React.ReactNode;
  gradient?: [string, string, string, string];
  gradientLocations?: [number, number, number, number];

  contentPaddingBottom?: number;
}

export function ParallaxDetailLayout({
  title,
  children,
  id,
  kind,
  backdropPath,
  posterPath,
  originalTitle,
  tagline,
  date,
  rating,
  voteCount,
  runtime,
  status,
  imageUrl,
  placeholders,
  fallbackIcon = 'film',
  heroHeight,
  crumb,
  heroContent,
  gradient = DEFAULT_GRADIENT,
  gradientLocations = DEFAULT_LOCATIONS,
  contentPaddingBottom = 140,
}: ParallaxDetailLayoutProps) {
  const insets = useSafeAreaInsets();
  const STICKY_H = STICKY_CONTENT_H + insets.top;

  // Resolve image source: direct URL takes priority over path-based
  const bg = imageUrl ?? buildImageUrl(backdropPath ?? posterPath, 'w780');
  const HERO_H = heroHeight ?? DEFAULT_BACKDROP_HEIGHT;
  const PAR_EXTRA = Math.ceil(HERO_H * PARALLAX_FACTOR);

  // Poster mode: when id, kind, and posterPath are all provided
  const isPosterMode = !!id && !!kind && !!posterPath;
  const poster = isPosterMode ? buildImageUrl(posterPath, 'w500') : null;
  const cachedFromCard = isPosterMode ? getPlaceholder(kind!, id!) : (placeholders ?? []);
  const posterImage = isPosterMode ? resolveHeroImage(kind!, id!, poster!) : null;

  const [bookmarked, toggleBookmark] = useBookmark(id ?? 0, kind ?? 'movie');

  const FADE_START = HERO_H * 0.5;
  const FADE_END = HERO_H * 0.84;

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, HERO_H],
          [0, PAR_EXTRA],
          Extrapolation.CLAMP,
        ),
      },
      {
        scale: interpolate(scrollY.value, [-160, 0], [1.14, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const stickyBgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [FADE_START, FADE_END], [0, 1], Extrapolation.CLAMP),
  }));

  const stickyTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [FADE_START + 24, FADE_END], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [FADE_START, FADE_END],
          [10, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={styles.root}>
      {/* ── STICKY HEADER ─────────────────────────────────────────── */}
      <View
        style={[styles.stickyHeader, { height: STICKY_H, paddingTop: insets.top }]}
        pointerEvents="box-none"
      >
        <Animated.View style={[StyleSheet.absoluteFill, stickyBgStyle]} pointerEvents="none">
          {bg ? (
            <Image
              source={{ uri: bg }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : null}
          <LinearGradient
            colors={['rgba(10,10,11,0.62)', 'rgba(10,10,11,0.90)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.stickyBorder} />
        </Animated.View>

        <View style={styles.stickyRow}>
          <BackButton variant="translucent" />
          <Animated.View style={[styles.stickyTitleBox, stickyTitleStyle]} pointerEvents="none">
            <Text numberOfLines={1} style={styles.stickyTitle}>
              {title}
            </Text>
          </Animated.View>
          {isPosterMode ? (
            <IconButton
              icon="bookmark"
              iconSize={16}
              active={bookmarked}
              onPress={toggleBookmark}
              accessibilityLabel={bookmarked ? 'Remover dos salvos' : 'Salvar'}
            />
          ) : null}
        </View>
      </View>

      {/* ── SCROLLABLE CONTENT ────────────────────────────────────── */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: contentPaddingBottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Backdrop with parallax */}
        <View style={[styles.heroOuter, { height: HERO_H }]}>
          <Animated.View
            style={[
              styles.parallaxImgWrap,
              { top: -PAR_EXTRA, height: HERO_H + PAR_EXTRA * 2 },
              parallaxStyle,
            ]}
          >
            {bg ? (
              <Image
                source={{ uri: bg }}
                placeholder={
                  cachedFromCard.length > 0
                    ? cachedFromCard.map((uri) => ({ uri }))
                    : undefined
                }
                placeholderContentFit="cover"
                style={styles.heroImg}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
              />
            ) : (
              <View style={[styles.heroImg, styles.heroFallback]}>
                <Feather name={fallbackIcon} size={52} color={palette.textMuted} />
              </View>
            )}
          </Animated.View>

          <LinearGradient
            colors={gradient}
            locations={gradientLocations}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Breadcrumb at top of hero (hero mode only) */}
          {crumb ? (
            <View
              style={[styles.heroCrumb, { paddingTop: insets.top + 8 }]}
              pointerEvents="none"
            >
              <Crumb label={crumb} />
            </View>
          ) : null}

          {/* Hero content at bottom (season monogram, collection title, etc.) */}
          {heroContent}
        </View>

        {/* Poster + title row (movie/TV mode only) */}
        {isPosterMode ? (
          <Animated.View
            entering={FadeInDown.delay(80).duration(420)}
            style={[styles.titleRow, { marginTop: -POSTER_OVERLAP }]}
          >
            <View style={styles.posterFrame}>
              {poster ? (
                <Image
                  source={{ uri: poster }}
                  placeholder={posterImage?.placeholder}
                  placeholderContentFit="cover"
                  style={styles.poster}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  recyclingKey={`detail-poster-${kind}-${id}`}
                  transition={posterImage?.transition}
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
                <Text numberOfLines={3} style={styles.titleText}>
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
        ) : null}

        {/* Tagline + quick stats (movie/TV mode only) */}
        {isPosterMode && (tagline || voteCount || status) ? (
          <View style={styles.lower}>
            {tagline ? (
              <Text italic style={styles.tagline}>
                "{tagline}"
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

        {children}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },

  // Sticky header
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  stickyBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.borderStrong,
  },
  stickyRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  stickyTitleBox: { flex: 1 },
  stickyTitle: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.text,
    letterSpacing: -0.3,
  },

  // Scroll
  scroll: { flex: 1 },

  // Hero backdrop
  heroOuter: { overflow: 'hidden' },
  parallaxImgWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  heroImg: { width: '100%', height: '100%' },
  heroFallback: {
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCrumb: {
    position: 'absolute',
    top: 0,
    left: 52,
    right: 20,
  },

  // Poster layout (movie/TV mode)
  titleRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 20,
    gap: 14,
  },
  posterFrame: {
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: {
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minHeight: POSTER_HEIGHT,
    justifyContent: 'flex-end',
    paddingTop: POSTER_OVERLAP,
    paddingBottom: 4,
  },
  titleText: {
    fontFamily: fonts.bodyBold,
    fontSize: 26,
    lineHeight: 30,
    color: palette.text,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  lower: {
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 18,
  },
  tagline: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 22,
    color: palette.textSecondary,
  },
  secondary: { flexDirection: 'row', gap: 28 },
});
