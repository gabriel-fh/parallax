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
import { CastCard } from '@/src/components/media/CastCard';
import { SectionHeader } from '@/src/components/media/SectionHeader';

import {
  useTvDetail,
  useTvEpisode,
  useTvSeason,
} from '@/src/hooks/queries/useTv';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import {
  formatDate,
  formatRating,
  formatRuntime,
  formatVotes,
} from '@/src/utils/formatters';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH * 0.95);
const GUEST_PREVIEW = 10;
const CAST_CARD_SIZE = 110;
const CAST_CARD_IMAGE_H = Math.round(CAST_CARD_SIZE * 1.5);

type NavTarget = { season: number; episode: number } | undefined;

export default function EpisodeScreen() {
  const insets = useSafeAreaInsets();
  const { tvId, seasonNumber, episodeNumber } = useLocalSearchParams<{
    tvId: string;
    seasonNumber: string;
    episodeNumber: string;
  }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);
  const epNum = Number(episodeNumber);

  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);
  const ep = useTvEpisode(tvIdNum, seasonNum, epNum);

  /* Prev/next navigation — within the season; if at boundary, hop to
     adjacent season's last/first episode. */
  const nav = useMemo(() => {
    const seasonsList = (tv.data?.seasons ?? [])
      .filter((s) => s.season_number > 0 || s.episode_count > 0)
      .map((s) => ({ n: s.season_number, count: s.episode_count }))
      .sort((a, b) => a.n - b.n);
    const epCount = season.data?.episodes.length ?? 0;
    let prev: NavTarget;
    let next: NavTarget;
    if (epNum > 1) {
      prev = { season: seasonNum, episode: epNum - 1 };
    } else {
      const i = seasonsList.findIndex((s) => s.n === seasonNum);
      if (i > 0) {
        const prevS = seasonsList[i - 1];
        prev = { season: prevS.n, episode: Math.max(1, prevS.count) };
      }
    }
    if (epCount > 0 && epNum < epCount) {
      next = { season: seasonNum, episode: epNum + 1 };
    } else if (epCount > 0) {
      const i = seasonsList.findIndex((s) => s.n === seasonNum);
      if (i >= 0 && i < seasonsList.length - 1) {
        next = { season: seasonsList[i + 1].n, episode: 1 };
      }
    }
    return { prev, next };
  }, [tv.data, season.data, seasonNum, epNum]);

  if (ep.isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (ep.isError || !ep.data) return <ErrorState />;

  const data = ep.data;
  const showName = tv.data?.name ?? '';
  const seasonName = season.data?.name ?? `Temporada ${seasonNum}`;
  const monogram = `S${String(seasonNum).padStart(2, '0')} · E${String(epNum).padStart(2, '0')}`;

  const still = buildImageUrl(data.still_path ?? tv.data?.backdrop_path, 'w780');

  const directors = (data.crew ?? []).filter((c) => c.job === 'Director');
  const writers = (data.crew ?? []).filter(
    (c) => c.department === 'Writing' || c.job === 'Writer' || c.job === 'Screenplay',
  );
  const guests = data.guest_stars ?? [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <View style={styles.hero}>
        <Animated.View entering={FadeIn.duration(500)} style={StyleSheet.absoluteFill}>
          {still ? (
            <Image
              source={{ uri: still }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={350}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.card }]} />
          )}
          <LinearGradient
            colors={[
              'rgba(10,10,11,0.55)',
              'rgba(10,10,11,0.1)',
              'rgba(10,10,11,0.8)',
              palette.bg,
            ]}
            locations={[0, 0.35, 0.85, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <View style={[styles.heroTop, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
            <Feather name="arrow-left" size={18} color={palette.text} />
          </Pressable>
          <View style={styles.crumb}>
            <Text variant="monoSmall" style={{ color: palette.textSecondary }} numberOfLines={1}>
              {`${showName.toUpperCase()}  ·  ${seasonName.toUpperCase()}`}
            </Text>
          </View>
        </View>

        <View style={styles.heroBottom}>
          <Animated.View entering={FadeInDown.delay(80).duration(500)}>
            <Text style={styles.monogram}>{monogram}</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(140).duration(500)}>
            <Text style={styles.epTitle} numberOfLines={3}>
              {data.name || `Episódio ${epNum}`}
            </Text>
            <View style={styles.heroMeta}>
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {formatDate(data.air_date)}
              </Text>
              {data.runtime ? (
                <>
                  <View style={styles.metaDot} />
                  <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                    {formatRuntime(data.runtime)}
                  </Text>
                </>
              ) : null}
              {data.vote_average > 0 ? (
                <>
                  <View style={styles.metaDot} />
                  <AntDesign name="star" size={12} color={palette.star} />
                  <Text variant="mono" style={{ color: palette.star, fontSize: 12 }}>
                    {formatRating(data.vote_average)}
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
        <Stat
          label="Duração"
          value={data.runtime ? formatRuntime(data.runtime) : '—'}
        />
        <Stat
          label="Votos"
          value={data.vote_count > 0 ? formatVotes(data.vote_count) : '—'}
        />
        <Stat
          label="Cód. produção"
          value={data.production_code || '—'}
        />
      </Animated.View>

      {/* ── Crew highlights ─────────────────────────────────────────────────── */}
      {directors.length > 0 || writers.length > 0 ? (
        <View style={styles.creditBlock}>
          {directors.length > 0 ? (
            <CreditLine label="Direção" names={directors.map((d) => d.name)} />
          ) : null}
          {writers.length > 0 ? (
            <CreditLine label="Roteiro" names={writers.map((w) => w.name)} />
          ) : null}
        </View>
      ) : null}

      {/* ── Guest stars ─────────────────────────────────────────────────────── */}
      {guests.length > 0 ? (
        <View style={{ marginTop: 40 }}>
          <SectionHeader title="Participações" count={`${guests.length}`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {guests.slice(0, GUEST_PREVIEW).map((g) => (
              <CastCard
                key={`${g.id}-${g.character}`}
                id={g.id}
                name={g.name}
                role={g.character}
                profilePath={g.profile_path}
                size={110}
              />
            ))}
            {guests.length > GUEST_PREVIEW ? (
              <Pressable
                onPress={() =>
                  router.push(
                    `/cast/episode/${tvIdNum}/${seasonNum}/${epNum}` as any,
                  )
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
                  {guests.length - GUEST_PREVIEW} mais
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
          {guests.length > GUEST_PREVIEW ? (
            <Pressable
              onPress={() =>
                router.push(
                  `/cast/episode/${tvIdNum}/${seasonNum}/${epNum}` as any,
                )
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

      {/* ── Footer navigation — prev / next episode ────────────────────────── */}
      <View style={styles.navWrap}>
        <View style={styles.navDivider} />
        <View style={styles.navRow}>
          <NavButton
            direction="prev"
            label={navLabel(nav.prev, seasonNum)}
            disabled={!nav.prev}
            onPress={() =>
              nav.prev &&
              router.replace(
                `/episode/${tvIdNum}/${nav.prev.season}/${nav.prev.episode}` as any,
              )
            }
          />
          <NavButton
            direction="next"
            label={navLabel(nav.next, seasonNum)}
            disabled={!nav.next}
            onPress={() =>
              nav.next &&
              router.replace(
                `/episode/${tvIdNum}/${nav.next.season}/${nav.next.episode}` as any,
              )
            }
          />
        </View>
      </View>
    </ScrollView>
  );
}

function navLabel(target: NavTarget, currentSeason: number): string {
  if (!target) return '—';
  const ep = `Ep. ${String(target.episode).padStart(2, '0')}`;
  if (target.season !== currentSeason) {
    return `T${target.season} · ${ep}`;
  }
  return ep;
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

function CreditLine({ label, names }: { label: string; names: string[] }) {
  return (
    <View style={styles.creditRow}>
      <Text variant="overline" style={{ width: 88 }}>
        {label}
      </Text>
      <Text
        style={{
          fontFamily: 'SpaceGrotesk_500Medium',
          fontSize: 14,
          lineHeight: 20,
          color: palette.text,
          flex: 1,
        }}
      >
        {Array.from(new Set(names)).join(' · ')}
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
        <Text variant="overline">{isPrev ? 'anterior' : 'próximo'}</Text>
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
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -1.8,
    color: palette.text,
    includeFontPadding: false,
  },
  epTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: palette.text,
    marginTop: 8,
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

  creditBlock: { paddingHorizontal: 20, marginTop: 32, gap: 14 },
  creditRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },

  navWrap: { marginTop: 40, paddingHorizontal: 20 },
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
