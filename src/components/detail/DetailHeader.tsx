import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { usePreferences } from '@/src/stores/preferences';
import type { MediaKind } from '@/src/services/api/types';
import { formatRating, formatYear } from '@/src/utils/formatters';

const { width: WIDTH } = Dimensions.get('window');
const BACKDROP_HEIGHT = Math.round(WIDTH * 0.62);

const POSTER_WIDTH = 112;
const POSTER_HEIGHT = Math.round(POSTER_WIDTH * 1.5);
const POSTER_OVERLAP = 64;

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
  type?: string;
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
  const bookmarked = usePreferences((s) => s.hasBookmark(id, kind));
  const toggle = usePreferences((s) => s.toggleBookmark);

  const bg = buildImageUrl(backdropPath ?? posterPath, 'w780');
  const poster = buildImageUrl(posterPath, 'w500');

  return (
    <View>
      {/* Backdrop */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.bgWrap}>
        {bg ? (
          <Image source={{ uri: bg }} style={styles.bg} contentFit="cover" transition={350} />
        ) : (
          <View style={[styles.bg, { backgroundColor: palette.card }]} />
        )}
        <LinearGradient
          colors={['rgba(10,10,11,0.45)', 'rgba(10,10,11,0)', 'rgba(10,10,11,0.85)', palette.bg]}
          locations={[0, 0.4, 0.9, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
          <Feather name="arrow-left" size={18} color={palette.text} />
        </Pressable>
        <Pressable
          onPress={() => toggle(id, kind)}
          style={[
            styles.iconBtn,
            bookmarked && { backgroundColor: palette.text, borderColor: palette.text },
          ]}
          hitSlop={10}
        >
          <Feather
            name="bookmark"
            size={16}
            color={bookmarked ? palette.bg : palette.text}
          />
        </Pressable>
      </View>

      {/* Title row: poster + title block side-by-side, equal height */}
      <Animated.View
        entering={FadeInDown.delay(80).duration(420)}
        style={[styles.titleRow, { marginTop: -POSTER_OVERLAP }]}
      >
        <View style={styles.posterFrame}>
          {poster ? (
            <Image source={{ uri: poster }} style={styles.poster} contentFit="cover" transition={300} />
          ) : (
            <View style={[styles.poster, { backgroundColor: palette.card }]} />
          )}
        </View>

        <View style={styles.titleBlock}>
          <View>
            <Text variant="small" style={{ color: palette.textSecondary }}>
              {kind === 'movie' ? 'Filme' : 'Série'}
            </Text>
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_700Bold',
                fontSize: 26,
                lineHeight: 30,
                color: palette.text,
                letterSpacing: -0.6,
                marginTop: 4,
              }}
              numberOfLines={3}
            >
              {title}
            </Text>
            {originalTitle && originalTitle !== title ? (
              <Text variant="small" style={{ marginTop: 4 }} numberOfLines={1}>
                {originalTitle}
              </Text>
            ) : null}
          </View>

          <View style={styles.metaRow}>
            {date ? (
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {formatYear(date)}
              </Text>
            ) : null}
            {runtime ? (
              <>
                <Dot />
                <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                  {runtime}
                </Text>
              </>
            ) : null}
            {typeof rating === 'number' && rating > 0 ? (
              <>
                <Dot />
                <AntDesign name="star" size={12} color={palette.star} />
                <Text variant="mono" style={{ color: palette.star, fontSize: 12 }}>
                  {formatRating(rating)}
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </Animated.View>

      {/* Tagline + secondary stats — full width */}
      {tagline || voteCount || status ? (
        <View style={styles.lower}>
          {tagline ? (
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_500Medium',
                fontSize: 16,
                lineHeight: 22,
                color: palette.textSecondary,
                fontStyle: 'italic',
              }}
            >
              “{tagline}”
            </Text>
          ) : null}

          {voteCount || status ? (
            <View style={styles.secondaryStats}>
              {voteCount ? (
                <SmallStat
                  label="Avaliações"
                  value={voteCount > 999 ? `${Math.round(voteCount / 1000)}K` : String(voteCount)}
                />
              ) : null}
              {status ? <SmallStat label="Status" value={status} /> : null}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Dot() {
  return <View style={styles.dot} />;
}

function SmallStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ minWidth: 60 }}>
      <Text variant="small" style={{ color: palette.textMuted }}>
        {label}
      </Text>
      <Text variant="title" style={{ fontSize: 14, marginTop: 2 }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bgWrap: { width: WIDTH, height: BACKDROP_HEIGHT },
  bg: { width: '100%', height: '100%' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(19,19,22,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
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
  titleBlock: {
    flex: 1,
    minHeight: POSTER_HEIGHT,
    justifyContent: 'flex-end',
    paddingTop: POSTER_OVERLAP,
    paddingBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  dot: { width: 3, height: 3, borderRadius: 3, backgroundColor: palette.textMuted },
  lower: {
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 18,
  },
  secondaryStats: {
    flexDirection: 'row',
    gap: 28,
  },
});
