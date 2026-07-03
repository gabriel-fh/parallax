import { Dimensions } from 'react-native';
import { router } from 'expo-router';

import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { ErrorState, LoadingScreen, NavBar } from '@/src/shared/ui';
import { getPlaceholder, routes, useSeasonParams } from '@/src/shared/lib';
import { InlineOverview, ParallaxDetailLayout } from '@/src/features/media';

import { SeasonHero } from './components/SeasonHero';
import { SeasonStats } from './components/SeasonStats';
import { SeasonCast } from './components/SeasonCast';
import { EpisodeList } from './components/EpisodeList';
import { useSeasonViewModel } from './lib/useSeasonViewModel';

const { width: WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(WIDTH * 1.1);

export function SeasonScreen() {
  const { tvId, seasonNumber } = useSeasonParams();
  const vm = useSeasonViewModel(tvId, seasonNumber);

  if (vm.loading) return <LoadingScreen variant="hero" />;
  if (vm.error || !vm.season) return <ErrorState />;

  const { tv, season, cast, aggregates, nav } = vm;

  const heroImg = buildImageUrl(
    season.poster_path ?? tv?.backdrop_path ?? tv?.poster_path,
    heroBackdropSize,
  );
  const placeholders = getPlaceholder('season', `${tvId}-${season.season_number}`);

  return (
    <ParallaxDetailLayout
      imageUrl={heroImg}
      placeholders={placeholders}
      heroHeight={HERO_HEIGHT}
      title={season.name}
      crumb={tv?.name}
      heroContent={<SeasonHero season={season} averageRating={aggregates.averageRating} />}
      contentPaddingBottom={60}
    >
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
    </ParallaxDetailLayout>
  );
}
