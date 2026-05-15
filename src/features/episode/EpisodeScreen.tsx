import { ScrollView } from 'react-native';
import { router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { routes, useEpisodeParams } from '@/src/shared/lib';
import { InlineOverview } from '@/src/features/media';

import { EpisodeHero } from './components/EpisodeHero';
import { EpisodeStats } from './components/EpisodeStats';
import { EpisodeCrew } from './components/EpisodeCrew';
import { GuestStars } from './components/GuestStars';
import { useEpisodeViewModel } from './lib/useEpisodeViewModel';
import { formatEpisodeNavLabel } from './lib/useEpisodeNavigation';

export function EpisodeScreen() {
  const { tvId, seasonNumber, episodeNumber } = useEpisodeParams();
  const vm = useEpisodeViewModel(tvId, seasonNumber, episodeNumber);

  if (vm.loading) return <LoadingScreen />;
  if (vm.error || !vm.episode) return <ErrorState />;

  const { tv, season, episode, guests, nav } = vm;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <EpisodeHero
        tvId={tvId}
        tv={tv}
        season={season}
        episode={episode}
        seasonNum={seasonNumber}
        episodeNum={episodeNumber}
      />
      <InlineOverview text={episode.overview} />
      <EpisodeStats episode={episode} />
      <EpisodeCrew crew={episode.crew} />
      <GuestStars
        tvId={tvId}
        seasonNumber={seasonNumber}
        episodeNumber={episodeNumber}
        guests={guests}
      />

      <NavBar
        prev={{
          label: formatEpisodeNavLabel(nav.prev, seasonNumber),
          hint: 'anterior',
          disabled: !nav.prev,
          onPress: () =>
            nav.prev &&
            router.replace(routes.episode(tvId, nav.prev.season, nav.prev.episode)),
        }}
        next={{
          label: formatEpisodeNavLabel(nav.next, seasonNumber),
          hint: 'próximo',
          disabled: !nav.next,
          onPress: () =>
            nav.next &&
            router.replace(routes.episode(tvId, nav.next.season, nav.next.episode)),
        }}
      />
    </ScrollView>
  );
}
