import { PosterCard } from "@/src/features/media";
import { spacing } from "@/src/shared/theme";
import { Dimensions, StyleSheet } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { LibraryListItem } from "../lib/useLibraryViewModel";

interface Props {
  items: LibraryListItem[];
}

const { width: WIDTH } = Dimensions.get("window");
const POSTER_CARD_MARGIN = 14;
const COLUMNS = 3;
const INNER_WIDTH = WIDTH - spacing.screen * 2;
const CARD_W = Math.floor((INNER_WIDTH - POSTER_CARD_MARGIN * (COLUMNS - 1)) / COLUMNS);

export function LibraryGrid({ items }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80)} style={styles.grid}>
      {items.map((item, index) => {
        const isLastInRow = (index + 1) % COLUMNS === 0 || index === items.length - 1;

        return (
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
            marginRight={isLastInRow ? 0 : POSTER_CARD_MARGIN}
          />
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: spacing.screen,
    paddingTop: 22,
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing.row + 4,
  },
});
