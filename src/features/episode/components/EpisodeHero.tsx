import { Dimensions, StyleSheet, View } from 'react-native';
import { HeroBackdrop, HeroTopBar, MonogramHeader } from '@/src/features/media';
import { buildImageUrl } from '@/src/data/api/client';
import { episodeLabel, formatDate, formatRuntime, getPlaceholder } from '@/src/shared/lib';
import type { EpisodeDetail, SeasonDetail, TvDetail } from '@/src/data/api/types';

const { width: WIDTH } = Dimensions.get('window');
const HEIGHT = Math.round(WIDTH * 0.95);

const EPISODE_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.55)',
  'rgba(10,10,11,0.1)',
  'rgba(10,10,11,0.8)',
  'rgba(10,10,11,1)',
];
const EPISODE_LOCATIONS: [number, number, number, number] = [0, 0.35, 0.85, 1];

interface Props {
  tvId: number;
  tv?: TvDetail;
  season?: SeasonDetail;
  episode: EpisodeDetail;
  seasonNum: number;
  episodeNum: number;
}

export function EpisodeHero({ tvId, tv, season, episode, seasonNum, episodeNum }: Props) {
  const still = buildImageUrl(episode.still_path ?? tv?.backdrop_path, 'w780');
  const crumb = `${tv?.name ?? ''}  ·  ${season?.name ?? `Temporada ${seasonNum}`}`;
  const cachedFromCard = getPlaceholder('episode', `${tvId}-${seasonNum}-${episodeNum}`);
  return (
    <View style={styles.hero}>
      <HeroBackdrop
        imageUrl={still}
        placeholderUrls={cachedFromCard}
        fallbackIcon="tv"
        gradient={EPISODE_GRADIENT}
        locations={EPISODE_LOCATIONS}
      />
      <HeroTopBar crumb={crumb} />
      <MonogramHeader
        monogramSize={56}
        monogram={`S${String(seasonNum).padStart(2, '0')} · E${String(episodeNum).padStart(2, '0')}`}
        title={episode.name || `Episódio ${episodeNum}`}
        meta={{
          date: formatDate(episode.air_date),
          runtime: episode.runtime ? formatRuntime(episode.runtime) : null,
          rating: episode.vote_average,
        }}
      />
    </View>
  );
}

// re-export for callers that don't want to import the badge directly
export { episodeLabel };

const styles = StyleSheet.create({
  hero: { width: WIDTH, height: HEIGHT },
});
