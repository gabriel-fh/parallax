import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { InlineOverview } from '@/src/features/media';
import { useTvDetail, useTvSeason } from '@/src/data/queries';

import { SeasonHero } from './components/SeasonHero';
import { SeasonStats } from './components/SeasonStats';
import { SeasonCast } from './components/SeasonCast';
import { EpisodeList } from './components/EpisodeList';
import { useSeasonNavigation } from './lib/useSeasonNavigation';

export function SeasonScreen() {
  const { tvId, seasonNumber } = useLocalSearchParams<{ tvId: string; seasonNumber: string }>();
  const tvIdNum = Number(tvId);
  const seasonNum = Number(seasonNumber);

  const tv = useTvDetail(tvIdNum);
  const season = useTvSeason(tvIdNum, seasonNum);
  const { prev, next } = useSeasonNavigation(tv.data?.seasons, seasonNum);

  const averageRating = useMemo(() => {
    const eps = season.data?.episodes ?? [];
    const rated = eps.filter((e) => e.vote_average > 0);
    if (rated.length === 0) return null;
    return rated.reduce((s, e) => s + e.vote_average, 0) / rated.length;
  }, [season.data]);

  if (season.isLoading) return <LoadingScreen />;
  if (season.isError || !season.data) return <ErrorState />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <SeasonHero tv={tv.data} season={season.data} averageRating={averageRating} />
      <InlineOverview text={season.data.overview} />
      <SeasonStats season={season.data} />
      <SeasonCast
        tvId={tvIdNum}
        seasonNumber={seasonNum}
        cast={season.data.credits?.cast ?? []}
      />
      <EpisodeList tvId={tvIdNum} seasonNumber={seasonNum} episodes={season.data.episodes} />

      {prev || next ? (
        <NavBar
          prev={{
            label: prev ? `Temporada ${prev}` : 'Início',
            disabled: !prev,
            onPress: () => prev && router.replace(`/season/${tvIdNum}/${prev}` as any),
          }}
          next={{
            label: next ? `Temporada ${next}` : 'Fim',
            disabled: !next,
            onPress: () => next && router.replace(`/season/${tvIdNum}/${next}` as any),
          }}
        />
      ) : null}
    </ScrollView>
  );
}
