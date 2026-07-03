import { Dimensions, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PosterCard } from '@/src/features/media';
import { spacing } from '@/src/shared/theme';
import type { LibraryListItem } from '../lib/useLibraryViewModel';

interface Props {
  items: LibraryListItem[];
}

const { width: WIDTH } = Dimensions.get('window');
/* PosterCard aplica marginRight interno de 14 — o card ocupa width + 14.
   3 colunas ≈ mesma largura dos cards dos trilhos da Home (110). */
const POSTER_CARD_MARGIN = 14;
const COLUMNS = 3;
const CARD_W = Math.floor((WIDTH - spacing.screen * 2) / COLUMNS) - POSTER_CARD_MARGIN;

export function LibraryGrid({ items }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80)} style={styles.grid}>
      {items.map((item) => (
        <PosterCard
          key={`${item.kind}-${item.id}`}
          id={item.id}
          kind={item.kind}
          title={item.snapshot.title}
          posterPath={item.snapshot.posterPath}
          backdropPath={item.snapshot.backdropPath}
          year={item.snapshot.date}
          rating={item.snapshot.voteAverage}
          personalRating={item.rating}
          width={CARD_W}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: spacing.screen,
    paddingTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.row + 4,
  },
});
