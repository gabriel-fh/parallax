import { StyleSheet, View } from "react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";

import type { Genre, MovieSummary } from "@/src/data/api/types";
import { formatYear } from "@/src/shared/lib";
import { fonts, palette, radii, spacing } from "@/src/shared/theme";
import { Pill, Text } from "@/src/shared/ui";

interface Props {
  movies: MovieSummary[];
  genres?: Genre[];
}

const DOT_SIZE = 12;
const LINE_WIDTH = 2;
const TIMELINE_PADDING = 28;

export function FilmMetadataTimeline({ movies, genres = [] }: Props) {
  if (movies.length === 0) return null;

  const genreMap = new Map(genres.map((g) => [g.id, g.name]));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="overline">Cronologia de Lançamentos</Text>
      </View>

      <View style={styles.timelineWrapper}>
        {/* Vertical timeline line */}
        <View style={styles.timelineLine} />

        {/* Timeline items */}
        {movies.map((movie, idx) => {
          const isEven = idx % 2 === 0;
          const year = formatYear(movie.release_date);
          const movieGenres = movie.genre_ids
            ?.slice(0, 2)
            .map((id) => genreMap.get(id))
            .filter(Boolean) as string[];

          return (
            <Animated.View
              key={movie.id}
              entering={isEven ? FadeInLeft.delay(idx * 60).duration(400) : FadeInRight.delay(idx * 60).duration(400)}
              style={[styles.timelineItem, isEven ? styles.itemLeft : styles.itemRight]}
            >
              {/* Timeline dot */}
              <View style={styles.dotWrapper}>
                <View style={styles.dot} />
              </View>

              {/* Card */}
              <View style={styles.card}>
                <View style={styles.yearBadge}>
                  <Text
                    variant="mono"
                    style={{
                      fontSize: 11,
                      color: palette.textSecondary,
                    }}
                  >
                    {year}
                  </Text>
                </View>

                <Text
                  numberOfLines={2}
                  style={{
                    fontFamily: fonts.bodyBold,
                    fontSize: 15,
                    lineHeight: 18,
                    letterSpacing: -0.2,
                    color: palette.text,
                    marginTop: 8,
                  }}
                >
                  {movie.title}
                </Text>

                {movieGenres.length > 0 && (
                  <View style={styles.genresRow}>
                    {movieGenres.map((genre) => (
                      <Pill key={genre} label={genre} />
                    ))}
                  </View>
                )}

                {movie.vote_average > 0 && (
                  <View style={styles.ratingBadge}>
                    <Text
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 12,
                        color: palette.star,
                      }}
                    >
                      ★ {movie.vote_average.toFixed(1)}
                    </Text>
                  </View>
                )}
              </View>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.screen,
    marginTop: 44,
    marginBottom: 20,
  },
  header: {
    marginBottom: 28,
  },
  timelineWrapper: {
    position: "relative",
    paddingVertical: 16,
  },
  timelineLine: {
    position: "absolute",
    left: TIMELINE_PADDING,
    top: 0,
    bottom: 0,
    width: LINE_WIDTH,
    backgroundColor: palette.border,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 32,
  },
  itemLeft: {
    paddingRight: TIMELINE_PADDING + 12,
  },
  itemRight: {
    flexDirection: "row-reverse",
    paddingLeft: TIMELINE_PADDING + 12,
  },
  dotWrapper: {
    width: TIMELINE_PADDING,
    alignItems: "center",
    paddingTop: 4,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: palette.star,
    borderWidth: 2,
    borderColor: palette.bg,
  },
  card: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
  },
  yearBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: palette.cardRaised,
    borderRadius: radii.xs,
  },
  genresRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  ratingBadge: {
    marginTop: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "rgba(255, 210, 74, 0.1)",
    borderRadius: radii.xs,
    alignSelf: "flex-start",
  },
});
