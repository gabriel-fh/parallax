import { ScrollView } from 'react-native';
import { router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { routes, useSeasonParams } from '@/src/shared/lib';
import { InlineOverview } from '@/src/features/media';

import { SeasonHero } from './components/SeasonHero';
import { SeasonStats } from './components/SeasonStats';
import { SeasonCast } from './components/SeasonCast';
import { EpisodeList } from './components/EpisodeList';
import { useSeasonViewModel } from './lib/useSeasonViewModel';

export function SeasonScreen() {
  const { tvId, seasonNumber } = useSeasonParams();
  const vm = useSeasonViewModel(tvId, seasonNumber);

  if (vm.loading) return <LoadingScreen />;
  if (vm.error || !vm.season) return <ErrorState />;

  const { tv, season, cast, aggregates, nav } = vm;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <SeasonHero tvId={tvId} tv={tv} season={season} averageRating={aggregates.averageRating} />
      <InlineOverview text={season.overview} />
      <SeasonStats season={season} />
      <SeasonCast tvId={tvId} seasonNumber={seasonNumber} cast={cast} />
      <EpisodeList tvId={tvId} seasonNumber={seasonNumber} episodes={season.episodes} />

      {nav.prev || nav.next ? (
        <NavBar
          prev={{
            label: nav.prev ? `Temporada ${nav.prev}` : 'Início',
            disabled: !nav.prev,
            onPress: () => nav.prev && router.replace(routes.season(tvId, nav.prev)),
          }}
          next={{
            label: nav.next ? `Temporada ${nav.next}` : 'Fim',
            disabled: !nav.next,
            onPress: () => nav.next && router.replace(routes.season(tvId, nav.next)),
          }}
        />
      ) : null}
    </ScrollView>
  );
}
