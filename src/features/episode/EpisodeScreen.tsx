import { ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';

import { palette } from '@/src/shared/theme';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { InlineOverview } from '@/src/features/media';
import { useTvDetail, useTvEpisode, useTvSeason } from '@/src/data/queries';

import { EpisodeHero } from './components/EpisodeHero';
import { EpisodeStats } from './components/EpisodeStats';
import { EpisodeCrew } from './components/EpisodeCrew';
import { GuestStars } from './components/GuestStars';
import {
  formatEpisodeNavLabel,
  useEpisodeNavigation,
} from './lib/useEpisodeNavigation';

export function EpisodeScreen() {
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

  const nav = useEpisodeNavigation(tv.data, season.data, seasonNum, epNum);

  if (ep.isLoading) return <LoadingScreen />;
  if (ep.isError || !ep.data) return <ErrorState />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <EpisodeHero
        tv={tv.data}
        season={season.data}
        episode={ep.data}
        seasonNum={seasonNum}
        episodeNum={epNum}
      />
      <InlineOverview text={ep.data.overview} />
      <EpisodeStats episode={ep.data} />
      <EpisodeCrew crew={ep.data.crew} />
      <GuestStars
        tvId={tvIdNum}
        seasonNumber={seasonNum}
        episodeNumber={epNum}
        guests={ep.data.guest_stars ?? []}
      />

      <NavBar
        prev={{
          label: formatEpisodeNavLabel(nav.prev, seasonNum),
          hint: 'anterior',
          disabled: !nav.prev,
          onPress: () =>
            nav.prev &&
            router.replace(`/episode/${tvIdNum}/${nav.prev.season}/${nav.prev.episode}` as any),
        }}
        next={{
          label: formatEpisodeNavLabel(nav.next, seasonNum),
          hint: 'próximo',
          disabled: !nav.next,
          onPress: () =>
            nav.next &&
            router.replace(`/episode/${tvIdNum}/${nav.next.season}/${nav.next.episode}` as any),
        }}
      />
    </ScrollView>
  );
}
