// TODO: Scroll-to-dismiss (Spotify-style) — Caminho 2
//
// OBJETIVO
// Quando o usuário está no topo do scroll (scrollY = 0) e continua arrastando
// para baixo, a tela inteira começa a descer. Se passar do threshold (~40% da
// altura da tela), fecha com router.back(). Se soltar antes, volta ao lugar com
// spring animation. Idêntico ao comportamento do player do Spotify.
//
// DEPENDÊNCIAS NECESSÁRIAS
// - react-native-gesture-handler (já instalado via Expo)
// - react-native-reanimated 4.x (já instalado)
// - Nenhuma lib nova necessária
//
// PASSO 1 — Substituir Animated.ScrollView por ScrollView do gesture handler
// Trocar:
//   import Animated from 'react-native-reanimated'
//   <Animated.ScrollView onScroll={scrollHandler} ...>
// Por:
//   import { ScrollView } from 'react-native-gesture-handler'
//   const animatedScrollRef = useAnimatedRef<Animated.ScrollView>()
//   <Animated.ScrollView ref={animatedScrollRef} onScroll={scrollHandler} ...>
// Isso permite que o GestureDetector coexista com o ScrollView.
//
// PASSO 2 — Criar o PanGesture de dismiss
// const translateY = useSharedValue(0)
// const atTop = useSharedValue(true) // true quando scrollY === 0
//
// Atualizar o scrollHandler para rastrear se está no topo:
//   onScroll: (e) => {
//     scrollY.value = e.contentOffset.y
//     atTop.value = e.contentOffset.y <= 0
//   }
//
// Criar o gesto:
//   const panGesture = Gesture.Pan()
//     .activeOffsetY([0, 10])          // só ativa se arrastar para baixo
//     .failOffsetY(-5)                 // falha se arrastar para cima (cede ao scroll)
//     .simultaneousWithExternalGesture(scrollRef) // coexiste com o scroll
//     .onUpdate((e) => {
//       if (!atTop.value && e.translationY > 0) return // só age quando no topo
//       translateY.value = Math.max(0, e.translationY)
//     })
//     .onEnd((e) => {
//       const SCREEN_H = Dimensions.get('window').height
//       const shouldClose = translateY.value > SCREEN_H * 0.38
//                        || e.velocityY > 800 // flick rápido também fecha
//       if (shouldClose) {
//         translateY.value = withTiming(SCREEN_H, { duration: 280 }, () => {
//           runOnJS(router.back)()
//         })
//       } else {
//         translateY.value = withSpring(0, { damping: 20, stiffness: 200 })
//       }
//     })
//
// PASSO 3 — Animar a tela durante o drag
// const screenStyle = useAnimatedStyle(() => {
//   const progress = translateY.value / Dimensions.get('window').height
//   return {
//     transform: [
//       { translateY: translateY.value },
//       { scale: interpolate(progress, [0, 1], [1, 0.92]) },
//     ],
//     borderRadius: interpolate(progress, [0, 0.05], [0, 16]),
//     opacity: interpolate(progress, [0, 0.8], [1, 0.6]),
//   }
// })
//
// Envolver o <View style={styles.root}> atual com:
//   <GestureDetector gesture={panGesture}>
//     <Animated.View style={[styles.root, screenStyle]}>
//       ...conteúdo atual...
//     </Animated.View>
//   </GestureDetector>
//
// PASSO 4 — Configurar o Stack no _layout.tsx para permitir fundo transparente
// Nas rotas de detalhe (movie, tv, season, episode, collection, person, etc.),
// adicionar ao <Stack.Screen>:
//   presentation="transparentModal"
//   animation="slide_from_bottom"
//   gestureEnabled={false}  // desativa o gesto nativo; o nosso substitui
//
// Isso faz com que a tela anterior fique visível atrás enquanto a atual desce,
// exatamente como o Spotify mostra o mini-player surgindo por baixo.
//
// PASSO 5 — Android: ajuste de overScrollMode
// No Animated.ScrollView, adicionar:
//   overScrollMode="never"   // remove o glow de overscroll do Android
// O pan gesture no Android pode precisar de ajuste em activeOffsetY para evitar
// conflito com o sistema de scroll nativo. Testar com scrollEventThrottle={1}.
//
// ARQUIVOS A MODIFICAR
// - src/features/media/components/ParallaxDetailLayout.tsx  (este arquivo)
// - app/_layout.tsx  (presentation das rotas de detalhe)
//
// EDGE CASES A VALIDAR
// - Flick rápido para baixo fecha mesmo sem passar do threshold de posição
// - Ao fechar, a animação de saída (~280ms) deve parecer contínua com o drag
// - Ao cancelar (spring back), deve parecer natural sem overshooting exagerado
// - No iOS, desativar o swipe nativo do Stack (gestureEnabled: false) para não
//   conflitar com o nosso gesto customizado
// - Testar em dispositivos com notch/dynamic island — a borderRadius da tela
//   ao descer cria o efeito visual de "card saindo da ilha"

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
import { useLibraryActions } from '@/src/stores/useLibraryActions';
import { toast } from '@/src/stores/toast';
import type { MediaSnapshot } from '@/src/stores/library';
import type { MediaKind } from '@/src/data/api/types';

import { MediaActionsRow } from './MediaActionsRow';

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
  /** Dados extras gravados no snapshot da biblioteca (para stats offline). */
  genreIds?: number[];
  runtimeMinutes?: number;

  // Hero mode — provide these for season/episode/collection layout
  imageUrl?: string | null;
  placeholders?: string[];
  fallbackIcon?: React.ComponentProps<typeof Feather>['name'];
  heroHeight?: number;
  crumb?: string;
  heroContent?: React.ReactNode;
  gradient?: [string, string, string, string];
  gradientLocations?: [number, number, number, number];
  stickyBlur?: number;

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
  genreIds,
  runtimeMinutes,
  imageUrl,
  placeholders,
  fallbackIcon = 'film',
  heroHeight,
  crumb,
  heroContent,
  gradient = DEFAULT_GRADIENT,
  gradientLocations = DEFAULT_LOCATIONS,
  stickyBlur,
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

  const snapshot: MediaSnapshot = {
    title,
    posterPath: posterPath ?? null,
    backdropPath: backdropPath ?? null,
    date,
    voteAverage: rating,
    genreIds,
    runtimeMinutes,
  };
  const lib = useLibraryActions(id ?? 0, kind ?? 'movie', snapshot);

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
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }, stickyBgStyle]} pointerEvents="none">
          {bg ? (
            <Image
              source={{ uri: bg }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
              blurRadius={stickyBlur}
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
              active={lib.watchlist}
              onPress={() => {
                toast(
                  lib.watchlist ? 'Removido de quero ver' : 'Adicionado a quero ver',
                  'bookmark',
                );
                lib.toggleWatchlist();
              }}
              accessibilityLabel={lib.watchlist ? 'Remover de quero ver' : 'Quero ver'}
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

        {/* Ações de biblioteca: quero ver / assistido+nota / favorito */}
        {isPosterMode ? (
          <MediaActionsRow id={id!} kind={kind!} snapshot={snapshot} />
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
