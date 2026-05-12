import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import { formatYear } from '@/src/utils/formatters';
import type { SeasonSummary } from '@/src/services/api/types';

interface Props {
  seasons: SeasonSummary[];
  selected: number;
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
        const active = s.season_number === selected;
        return (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.season_number)}
            style={styles.card}
          >
            <View
              style={[
                styles.posterWrap,
                active && { borderColor: palette.text },
              ]}
            >
              {s.poster_path ? (
                <Image
                  source={{ uri: buildImageUrl(s.poster_path, 'w300') ?? undefined }}
                  style={styles.poster}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View style={[styles.poster, { backgroundColor: palette.card }]} />
              )}
            </View>
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_500Medium',
                fontSize: 13,
                color: active ? palette.text : palette.textSecondary,
                marginTop: 8,
              }}
              numberOfLines={1}
            >
              Temp. {s.season_number}
            </Text>
            <Text variant="small" style={{ marginTop: 2 }} numberOfLines={1}>
              {formatYear(s.air_date)} · {s.episode_count} ep.
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { width: 100, marginRight: 12 },
  posterWrap: {
    width: 100,
    height: 150,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  poster: { width: '100%', height: '100%' },
});
