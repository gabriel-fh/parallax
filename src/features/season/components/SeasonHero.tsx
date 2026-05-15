import { Dimensions, StyleSheet, View } from 'react-native';
import { HeroBackdrop, HeroTopBar, MonogramHeader } from '@/src/features/media';
import { formatRating, formatYear, getPlaceholder, seasonLabel } from '@/src/shared/lib';
import { buildImageUrl } from '@/src/data/api/client';
import type { SeasonDetail, TvDetail } from '@/src/data/api/types';

const { width: WIDTH } = Dimensions.get('window');
const HEIGHT = Math.round(WIDTH * 1.1);

interface Props {
  tvId: number;
  tv?: TvDetail;
  season: SeasonDetail;
  averageRating?: number | null;
}

export function SeasonHero({ tvId, tv, season, averageRating }: Props) {
  const heroImg = buildImageUrl(
    season.poster_path ?? tv?.backdrop_path ?? tv?.poster_path,
    'w780',
  );
  const cachedFromCard = getPlaceholder('season', `${tvId}-${season.season_number}`);
  return (
    <View style={styles.hero}>
      <HeroBackdrop imageUrl={heroImg} placeholderUrls={cachedFromCard} fallbackIcon="film" />
      <HeroTopBar crumb={tv?.name ?? ''} />
      <MonogramHeader
        monogram={seasonLabel(season.season_number)}
        title={season.name}
        meta={{
          date: formatYear(season.air_date),
          episodes: `${season.episodes.length} ep.`,
          rating: averageRating ?? undefined,
        }}
      />
    </View>
  );
}

// Provide formatted rating in a single place if needed elsewhere
export const formatSeasonRating = formatRating;

const styles = StyleSheet.create({
  hero: { width: WIDTH, height: HEIGHT },
});
