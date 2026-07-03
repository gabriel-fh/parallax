import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { InlineOverview, ParallaxDetailLayout } from '@/src/features/media';
import { formatRating, formatVotes, getPlaceholder, useIdParam } from '@/src/shared/lib';
import { fonts, palette } from '@/src/shared/theme';
import { ErrorState, LoadingScreen, StatGrid, Text, type StatGridItem } from '@/src/shared/ui';

import { CollectionChapter } from './components/CollectionChapter';
import { useCollectionViewModel } from './lib/useCollectionViewModel';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH * 1.0);

export function CollectionScreen() {
  const id = useIdParam();
  const vm = useCollectionViewModel(id);

  if (vm.loading) return <LoadingScreen variant="hero" />;
  if (vm.error || !vm.data) return <ErrorState />;

  const { data, chronological, aggregates, progress } = vm;
  const bg = buildImageUrl(data.backdrop_path ?? data.poster_path, heroBackdropSize);
  const cachedFromCard = getPlaceholder('collection', id);

  const stats: StatGridItem[] = [
    { label: 'Filmes', value: String(aggregates.count) },
    { label: 'Período', value: aggregates.yearRange },
    {
      label: 'Avaliação média',
      value: aggregates.averageRating ? `★ ${formatRating(aggregates.averageRating)}` : '—',
    },
    {
      label: 'Avaliações',
      value: aggregates.totalVotes > 0 ? formatVotes(aggregates.totalVotes) : '—',
    },
  ];

  const heroContent = (
    <View style={styles.heroBottom}>
      <Animated.View entering={FadeInDown.delay(80).duration(500)}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowMark} />
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 11,
              letterSpacing: 2.4,
              color: palette.textSecondary,
            }}
          >
            COLEÇÃO
          </Text>
        </View>
        <Text
          numberOfLines={3}
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: 36,
            lineHeight: 40,
            letterSpacing: -1.2,
            color: palette.text,
            marginTop: 10,
          }}
        >
          {data.name}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).duration(500)} style={styles.heroMetaRow}>
        <View style={styles.heroBadge}>
          <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
            {aggregates.count} {aggregates.count === 1 ? 'filme' : 'filmes'}
          </Text>
        </View>
        <View style={styles.heroBadge}>
          <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
            {aggregates.yearRange}
          </Text>
        </View>
      </Animated.View>
    </View>
  );

  return (
    <ParallaxDetailLayout
      imageUrl={bg}
      placeholders={cachedFromCard}
      heroHeight={HERO_HEIGHT}
      title={data.name}
      heroContent={heroContent}
      contentPaddingBottom={100}
    >
      <InlineOverview text={data.overview} />

      <StatGrid items={stats} />

      {/* Progresso "já assisti" da coleção */}
      <View style={styles.progressBlock}>
        <View style={styles.progressLabelRow}>
          <Text variant="overline">SEU PROGRESSO</Text>
          <Text variant="mono" style={{ color: palette.text }}>
            {progress.watchedCount}/{aggregates.count}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress.ratio * 100}%` }]} />
        </View>
      </View>

      <View style={styles.chronologyHeader}>
        <Text variant="overline">Detalhes de Cada Filme</Text>
        <Text
          style={{
            fontFamily: fonts.monoMedium,
            fontSize: 36,
            lineHeight: 40,
            letterSpacing: -1.6,
            color: palette.text,
            includeFontPadding: false,
          }}
        >
          {String(aggregates.count).padStart(2, '0')}
        </Text>
      </View>

      <View>
        {chronological.map((movie, idx) => (
          <CollectionChapter
            key={movie.id}
            index={idx + 1}
            movie={movie}
            watched={progress.isWatched(movie.id)}
            onToggleWatched={progress.toggleWatched}
          />
        ))}
      </View>
    </ParallaxDetailLayout>
  );
}

const styles = StyleSheet.create({
  heroBottom: { position: 'absolute', bottom: 28, left: 20, right: 20 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eyebrowMark: { width: 22, height: 1, backgroundColor: palette.textSecondary },
  heroMetaRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: 'rgba(19,19,22,0.55)',
  },
  chronologyHeader: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 44,
    marginBottom: 8,
  },
  progressBlock: {
    marginHorizontal: 20,
    marginTop: 28,
  },
  progressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: palette.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: palette.text,
  },
});
