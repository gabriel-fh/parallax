import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Feather } from '@expo/vector-icons';
import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { formatRating, formatYear } from '@/src/shared/lib';
import type { SeasonSummary } from '@/src/data/api/types';

interface Props {
  seasons: SeasonSummary[];
  selected?: number;
  onSelect: (n: number) => void;
}

export function SeasonSelector({ seasons, selected, onSelect }: Props) {
  const visible = seasons.filter((s) => s.season_number > 0 || s.episode_count > 0);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 4 }}
    >
      {visible.map((s) => {
        const active = typeof selected === 'number' && s.season_number === selected;
        return (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.season_number)}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}
          >
            <View
              style={[styles.poster, active && { borderColor: palette.text }]}
            >
              {s.poster_path ? (
                <Image
                  source={{ uri: buildImageUrl(s.poster_path, 'w300') ?? undefined }}
                  style={styles.image}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  recyclingKey={`season-card-${s.id}`}
                  transition={120}
                />
              ) : (
                <View style={[styles.image, styles.posterFallback]}>
                  <Feather name="film" size={32} color={palette.textMuted} />
                </View>
              )}
            </View>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 14,
                color: active ? palette.text : palette.textSecondary,
                marginTop: 10,
              }}
            >
              Temp. {s.season_number}
            </Text>
            <Text variant="small" style={{ marginTop: 2 }} numberOfLines={1}>
              {formatYear(s.air_date)} · {s.episode_count} ep.
            </Text>
            {typeof s.vote_average === 'number' && s.vote_average > 0 ? (
              <View style={styles.rating}>
                <AntDesign name="star" size={11} color={palette.star} />
                <Text variant="mono" style={{ color: palette.star, fontSize: 11, lineHeight: 14 }}>
                  {formatRating(s.vote_average)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { width: 130, marginRight: 10 },
  poster: {
    width: 130,
    height: 195,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  image: { width: '100%', height: '100%' },
  posterFallback: { backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
});
