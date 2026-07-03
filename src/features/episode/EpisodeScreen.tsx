import { Dimensions } from 'react-native';
import { router } from 'expo-router';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { getPlaceholder, routes, useEpisodeParams } from '@/src/shared/lib';
import { InlineOverview, ParallaxDetailLayout } from '@/src/features/media';

import { EpisodeHero } from './components/EpisodeHero';
import { EpisodeStats } from './components/EpisodeStats';
import { EpisodeCrew } from './components/EpisodeCrew';
import { GuestStars } from './components/GuestStars';
import { useEpisodeViewModel } from './lib/useEpisodeViewModel';
import { formatEpisodeNavLabel } from './lib/useEpisodeNavigation';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH * 0.95);

const EPISODE_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.55)',
  'rgba(10,10,11,0.1)',
  'rgba(10,10,11,0.8)',
  'rgba(10,10,11,1)',
];
const EPISODE_LOCATIONS: [number, number, number, number] = [0, 0.35, 0.85, 1];

export function EpisodeScreen() {
  const { tvId, seasonNumber, episodeNumber } = useEpisodeParams();
  const vm = useEpisodeViewModel(tvId, seasonNumber, episodeNumber);

  if (vm.loading) return <LoadingScreen variant="hero" />;
  if (vm.error || !vm.episode) return <ErrorState />;

  const { tv, season, episode, guests, nav } = vm;

  const still = buildImageUrl(episode.still_path ?? tv?.backdrop_path, heroBackdropSize);
  const crumb = `${tv?.name ?? ''}  ·  ${season?.name ?? `Temporada ${seasonNumber}`}`;
  const placeholders = getPlaceholder('episode', `${tvId}-${seasonNumber}-${episodeNumber}`);

  return (
    <ParallaxDetailLayout
      imageUrl={still}
      placeholders={placeholders}
      fallbackIcon="tv"
      gradient={EPISODE_GRADIENT}
      gradientLocations={EPISODE_LOCATIONS}
      heroHeight={HERO_HEIGHT}
      title={`T${String(seasonNumber).padStart(2, '0')} · Ep. ${String(episodeNumber).padStart(2, '0')}  —  ${episode.name || `Episódio ${episodeNumber}`}`}
      crumb={crumb}
      heroContent={
        <EpisodeHero
          episode={episode}
          seasonNum={seasonNumber}
          episodeNum={episodeNumber}
        />
      }
      contentPaddingBottom={60}
    >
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
    </ParallaxDetailLayout>
  );
}
