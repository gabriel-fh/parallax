import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { buildImageUrl, heroBackdropSize } from "@/src/data/api/client";
import type { BelongsToCollection } from "@/src/data/api/types";
import { useCollection } from "@/src/data/queries";
import { prefetchImages, rememberPlaceholder, routes } from "@/src/shared/lib";
import { fonts, palette, radii, spacing } from "@/src/shared/theme";
import { Text } from "@/src/shared/ui";

interface Props {
  collection: BelongsToCollection;
}

const CARD_HEIGHT = 244;
const POSTER_W = 96;
const POSTER_H = Math.round(POSTER_W * 1.5);
const STACK_STEP_X = 16;
const STACK_STEP_Y = 8;

export function FilmSagaSection({ collection }: Props) {
  const { data } = useCollection(collection.id);

  const partsCount = data?.parts?.length ?? 0;
  const posterStack = (data?.parts ?? [])
    .slice()
    .sort((a, b) => (a.release_date ?? "").localeCompare(b.release_date ?? ""))
    .filter((p) => p.poster_path)
    .slice(0, 3);

  if (partsCount === 0) return null;

  const backdropSmall = buildImageUrl(collection.backdrop_path, "w300");
  const posterSmall = buildImageUrl(collection.poster_path, "w300");

  const onPress = () => {
    rememberPlaceholder("collection", collection.id, [backdropSmall, posterSmall]);
    prefetchImages([
      backdropSmall,
      buildImageUrl(collection.backdrop_path, heroBackdropSize),
      buildImageUrl(collection.poster_path, heroBackdropSize),
    ]);
    router.push(routes.collection(collection.id));
  };

  return (
    <Animated.View entering={FadeInDown.duration(500).delay(100)} style={styles.container}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
      >
        {/* Main content: text left, posters right */}
        <View style={styles.contentRow}>
          {/* Left: Text content */}
          <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.textBlock}>
            <View style={styles.eyebrowRow}>
              <View style={styles.eyebrowMark} />
              <Text
                style={{
                  fontFamily: fonts.monoMedium,
                  fontSize: 10,
                  letterSpacing: 1.8,
                  color: palette.textSecondary,
                }}
              >
                SAGA CINEMATOGRÁFICA
              </Text>
            </View>

            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.bodyBold,
                fontSize: 20,
                lineHeight: 24,
                letterSpacing: -0.5,
                color: palette.text,
                marginTop: 12,
              }}
            >
              {collection.name.replace(/Collection$/i, "").trim()}
            </Text>

            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.body,
                fontSize: 13,
                lineHeight: 18,
                color: palette.textSecondary,
                marginTop: 8,
              }}
            >
              {partsCount} {partsCount === 1 ? "filme" : "filmes"} — Uma jornada cinematográfica
            </Text>

            <Animated.View entering={FadeInDown.delay(250).duration(500)} style={styles.ctaRow}>
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 12,
                  color: palette.text,
                }}
              >
                Explorar
              </Text>
              <Feather name="arrow-right" size={12} color={palette.text} />
            </Animated.View>
          </Animated.View>

          {/* Right: Poster stack */}
          {posterStack.length > 0 && (
            <View pointerEvents="none" style={styles.posterStack}>
              {posterStack.map((movie, i) => {
                const rotation = (i - 1) * 6;
                const delay = i * 80;
                return (
                  <Animated.View
                    key={movie.id}
                    entering={FadeInDown.delay(200 + delay).duration(500)}
                    style={{
                      position: "absolute",
                      right: i * STACK_STEP_X,
                      bottom: i * STACK_STEP_Y,
                      zIndex: posterStack.length - i,
                    }}
                  >
                    {/* rotate fica no filho: no wrapper, o FadeInDown (layout
                        animation) sobrescreveria o transform */}
                    <View style={[styles.posterFrame, { transform: [{ rotate: `${rotation}deg` }] }]}>
                      <Image
                        source={{
                          uri: buildImageUrl(movie.poster_path, "w300") ?? undefined,
                        }}
                        style={styles.poster}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        recyclingKey={`saga-poster-${collection.id}-${movie.id}`}
                      />
                    </View>
                  </Animated.View>
                );
              })}
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.screen,
    marginTop: 36,
    marginBottom: 20,
  },
  card: {
    height: CARD_HEIGHT,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    backgroundColor: palette.surface,
    overflow: "hidden",
  },
  contentRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 24,
    paddingRight: 24,
    paddingVertical: 20,
  },
  textBlock: {
    flex: 1,
    justifyContent: "center",
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eyebrowMark: {
    width: 16,
    height: 1,
    backgroundColor: palette.textSecondary,
  },
  ctaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
  },
  posterStack: {
    width: POSTER_W + STACK_STEP_X * 2 + 8,
    height: POSTER_H + STACK_STEP_Y * 2 + 8,
    position: "relative",
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.border,
  },
  poster: {
    width: "100%",
    height: "100%",
  },
});
