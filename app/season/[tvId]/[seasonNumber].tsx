import { useMemo } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Text } from '@/src/components/primitives/Text';
import { ErrorState } from '@/src/components/media/ErrorState';
import { EpisodeCard } from '@/src/components/media/EpisodeCard';
import { CastCard } from '@/src/components/media/CastCard';
import { SectionHeader } from '@/src/components/media/SectionHeader';

import { useTvSeason, useTvDetail } from '@/src/hooks/queries/useTv';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatDate, formatRating, formatRuntime, formatYear } from '@/src/utils/formatters';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH * 1.1);
const CAST_PREVIEW = 10;
const CAST_CARD_SIZE = 110;
const CAST_CARD_IMAGE_H = Math.round(CAST_CARD_SIZE * 1.5);

export default function SeasonScreen() {
  const insets = useSafeAreaInsets();
  const { tvId, seasonNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);
  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);

  const { prevSeason, nextSeason } = useMemo(() => {
    const list = (tv.data?.seasons ?? [])
      .filter((s) => s.season_number > 0 || s.episode_count > 0)
      .map((s) => s.season_number)
      .sort((a, b) => a - b);
    const idx = list.indexOf(seasonNum);
    return {
      prevSeason: idx > 0 ? list[idx - 1] : undefined,
      nextSeason: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined,
    };
  }, [tv.data, seasonNum]);

  if (season.isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (season.isError || !season.data) return <ErrorState />;

  const data = season.data;
  const showName = tv.data?.name ?? '';
  const epCount = data.episodes.length;
  const totalRuntime = data.episodes.reduce((sum, ep) => sum + (ep.runtime ?? 0), 0);
  const ratedEps = data.episodes.filter((e) => e.vote_average > 0);
  const avgRating = ratedEps.length
    ? ratedEps.reduce((s, e) => s + e.vote_average, 0) / ratedEps.length
    : null;
  const finale = data.episodes[data.episodes.length - 1]?.air_date ?? null;

  const heroImg = buildImageUrl(
    data.poster_path ?? tv.data?.backdrop_path ?? tv.data?.poster_path,
    'w780',
  );
  const cast = data.credits?.cast ?? [];
  const monogram = `S${String(seasonNum).padStart(2, '0')}`;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <View style={styles.hero}>
        <Animated.View entering={FadeIn.duration(500)} style={StyleSheet.absoluteFill}>
          {heroImg ? (
            <Image
              source={{ uri: heroImg }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={350}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.card }]} />
          )}
          <LinearGradient
            colors={[
              'rgba(10,10,11,0.45)',
              'rgba(10,10,11,0.15)',
              'rgba(10,10,11,0.78)',
              palette.bg,
            ]}
            locations={[0, 0.32, 0.82, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <View style={[styles.heroTop, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
            <Feather name="arrow-left" size={18} color={palette.text} />
          </Pressable>
          <View style={styles.crumb}>
            <Text variant="monoSmall" style={{ color: palette.textSecondary }}>
              {showName.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Massive identifier — anchor of the screen */}
        <View style={styles.heroBottom}>
          <Animated.View entering={FadeInDown.delay(80).duration(500)}>
            <Text style={styles.monogram}>{monogram}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(140).duration(500)}>
            <Text style={styles.seasonTitle} numberOfLines={2}>
              {data.name}
            </Text>
            <View style={styles.heroMeta}>
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {formatYear(data.air_date)}
              </Text>
              <View style={styles.metaDot} />
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {epCount} ep.
              </Text>
              {avgRating ? (
                <>
                  <View style={styles.metaDot} />
                  <AntDesign name="star" size={12} color={palette.star} />
                  <Text variant="mono" style={{ color: palette.star, fontSize: 12 }}>
                    {formatRating(avgRating)}
                  </Text>
                </>
              ) : null}
            </View>
          </Animated.View>
        </View>
      </View>

      {/* ── Overview ────────────────────────────────────────────────────────── */}
      {data.overview ? (
        <Animated.View entering={FadeInDown.delay(180).duration(420)} style={styles.overview}>
          <View style={styles.ovIndicator} />
          <Text
            style={{
              fontFamily: 'SpaceGrotesk_400Regular',
              fontSize: 15,
              lineHeight: 24,
              color: palette.textSecondary,
              flex: 1,
            }}
          >
            {data.overview}
          </Text>
        </Animated.View>
      ) : null}

      {/* ── Stats grid ──────────────────────────────────────────────────────── */}
      <Animated.View entering={FadeInDown.delay(220).duration(420)} style={styles.statsGrid}>
        <Stat label="Estreia" value={formatDate(data.air_date)} />
        <Stat label="Final" value={formatDate(finale)} />
        <Stat label="Episódios" value={String(epCount)} />
        <Stat
          label="Duração total"
          value={totalRuntime > 0 ? formatRuntime(totalRuntime) : '—'}
        />
      </Animated.View>

      {/* ── Cast ───────────────────────────────────────────────────────────── */}
      {cast.length > 0 ? (
        <View style={{ marginTop: 40 }}>
          <SectionHeader title="Elenco da temporada" count={`${cast.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {cast.slice(0, CAST_PREVIEW).map((c: any) => (
              <CastCard
                key={`${c.id}-${c.character ?? ''}`}
                id={c.id}
                name={c.name}
                role={c.character ?? c.roles?.[0]?.character ?? ''}
                profilePath={c.profile_path}
                size={110}
              />
            ))}
            {cast.length > CAST_PREVIEW ? (
              <Pressable
                onPress={() =>
                  router.push(`/cast/season/${tvIdNum}/${seasonNum}` as any)
                }
                style={styles.moreCard}
              >
                <View style={styles.morePlus}>
                  <Feather name="arrow-right" size={18} color={palette.text} />
                </View>
                <Text variant="small" style={{ marginTop: 10, color: palette.text }}>
                  Ver todos
                </Text>
                <Text variant="monoSmall" style={{ marginTop: 2 }}>
                  {cast.length - CAST_PREVIEW} mais
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
          {cast.length > CAST_PREVIEW ? (
            <Pressable
              onPress={() =>
                router.push(`/cast/season/${tvIdNum}/${seasonNum}` as any)
              }
              style={styles.fullButton}
            >
              <Text variant="caption" style={{ color: palette.text }}>
                Ver elenco completo
              </Text>
              <Feather name="arrow-right" size={14} color={palette.text} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* ── Episodes ────────────────────────────────────────────────────────── */}
      <View style={{ marginTop: 44 }}>
        <View style={styles.epHeader}>
          <Text variant="overline">Episódios</Text>
          <Text style={styles.epCountBig}>{String(epCount).padStart(2, '0')}</Text>
        </View>
        <View style={styles.epList}>
          {data.episodes.map((ep) => (
            <EpisodeCard
              key={ep.id}
              episode={ep}
              onPress={() =>
                router.push(
                  `/episode/${tvIdNum}/${seasonNum}/${ep.episode_number}` as any,
                )
              }
            />
          ))}
        </View>
      </View>

      {/* ── Footer navigation — prev / next season ─────────────────────────── */}
      {(prevSeason || nextSeason) ? (
        <View style={styles.navWrap}>
          <View style={styles.navDivider} />
          <View style={styles.navRow}>
            <NavButton
              direction="prev"
              label={prevSeason ? `Temporada ${prevSeason}` : 'Início'}
              disabled={!prevSeason}
              onPress={() =>
                prevSeason && router.replace(`/season/${tvIdNum}/${prevSeason}` as any)
              }
            />
            <NavButton
              direction="next"
              label={nextSeason ? `Temporada ${nextSeason}` : 'Fim'}
              disabled={!nextSeason}
              onPress={() =>
                nextSeason && router.replace(`/season/${tvIdNum}/${nextSeason}` as any)
              }
            />
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCell}>
      <Text variant="overline">{label}</Text>
      <Text
        style={{
          fontFamily: 'SpaceGrotesk_700Bold',
          fontSize: 18,
          lineHeight: 22,
          color: palette.text,
          marginTop: 6,
        }}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

function NavButton({
  direction,
  label,
  disabled,
  onPress,
}: {
  direction: 'prev' | 'next';
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const isPrev = direction === 'prev';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.navBtn,
        isPrev ? styles.navBtnPrev : styles.navBtnNext,
        disabled && { opacity: 0.35 },
        pressed && !disabled && { backgroundColor: palette.cardRaised },
      ]}
    >
      {isPrev ? (
        <Feather name="arrow-left" size={16} color={palette.text} />
      ) : null}
      <View style={{ flex: 1, alignItems: isPrev ? 'flex-start' : 'flex-end' }}>
        <Text variant="overline">{isPrev ? 'anterior' : 'próxima'}</Text>
        <Text
          style={{
            fontFamily: 'SpaceGrotesk_500Medium',
            fontSize: 14,
            color: palette.text,
            marginTop: 2,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      {!isPrev ? (
        <Feather name="arrow-right" size={16} color={palette.text} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hero: { width: WIDTH, height: HERO_HEIGHT },
  heroTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  crumb: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: 'rgba(19,19,22,0.5)',
  },

  heroBottom: { position: 'absolute', bottom: 28, left: 20, right: 20 },
  monogram: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 112,
    lineHeight: 110,
    letterSpacing: -4,
    color: palette.text,
    includeFontPadding: false,
  },
  seasonTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: palette.text,
    marginTop: 6,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  metaDot: { width: 3, height: 3, borderRadius: 3, backgroundColor: palette.textMuted },

  overview: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: 20,
    marginTop: 28,
  },
  ovIndicator: {
    width: 2,
    backgroundColor: palette.text,
    marginTop: 6,
    marginBottom: 6,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 20,
    marginTop: 32,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  statCell: {
    width: '50%',
    paddingVertical: 18,
    paddingRight: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },

  epHeader: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  epCountBig: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1.6,
    color: palette.text,
    includeFontPadding: false,
  },
  epList: { paddingHorizontal: 20 },

  navWrap: { marginTop: 32, paddingHorizontal: 20 },
  navDivider: { height: 1, backgroundColor: palette.border, marginBottom: 18 },
  navRow: { flexDirection: 'row', gap: 10 },
  navBtn: {
    flex: 1,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navBtnPrev: { borderLeftWidth: 3, borderLeftColor: palette.text },
  navBtnNext: { borderRightWidth: 3, borderRightColor: palette.text },

  moreCard: { width: CAST_CARD_SIZE, alignItems: 'flex-start' },
  morePlus: {
    width: CAST_CARD_SIZE,
    height: CAST_CARD_IMAGE_H,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
