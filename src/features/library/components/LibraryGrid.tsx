import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PosterCard } from '@/src/features/media';
import type { Bookmark } from '@/src/stores/preferences';
import type { MovieDetail, TvDetail } from '@/src/data/api/types';

type Detail = MovieDetail | TvDetail;

interface Props {
  items: { bookmark: Bookmark; data: Detail }[];
  cardWidth?: number;
}

export function LibraryGrid({ items, cardWidth = 150 }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80)} style={styles.grid}>
      {items.map(({ bookmark, data }) => {
        const isMovie = bookmark.kind === 'movie';
        const m = isMovie ? (data as MovieDetail) : null;
        const t = !isMovie ? (data as TvDetail) : null;
        return (
          <PosterCard
            key={`${bookmark.kind}-${bookmark.id}`}
            id={bookmark.id}
            kind={bookmark.kind}
            title={m ? m.title : t!.name}
            posterPath={data.poster_path}
            backdropPath={data.backdrop_path}
            year={m ? m.release_date : t!.first_air_date}
            rating={data.vote_average}
            width={cardWidth}
          />
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: 20,
    paddingTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

