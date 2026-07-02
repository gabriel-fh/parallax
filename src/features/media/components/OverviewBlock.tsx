import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { useDiscoverFilters } from '@/src/stores/discoverFilters';
import { InlineOverview } from './InlineOverview';
import type { Genre, MediaKind } from '@/src/data/api/types';

interface Props {
  overview: string;
  genres?: Genre[];
  /** Habilita navegar para a descoberta filtrada ao tocar num gênero. */
  kind?: MediaKind;
}

export function OverviewBlock({ overview, genres, kind }: Props) {
  const presetGenre = useDiscoverFilters((s) => s.presetGenre);

  const openGenre = (genreId: number) => {
    if (!kind) return;
    presetGenre(kind, genreId);
    router.push(routes.discover);
  };

  return (
    <View>
      {genres && genres.length > 0 ? (
        <Animated.View entering={FadeInDown.delay(60).duration(380)} style={styles.section}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
          >
            {genres.map((g, i) => (
              <Animated.View
                key={g.id}
                entering={FadeInDown.delay(100 + i * 55).duration(340)}
              >
                <Pressable
                  onPress={kind ? () => openGenre(g.id) : undefined}
                  disabled={!kind}
                  accessibilityRole={kind ? 'button' : undefined}
                  accessibilityLabel={kind ? `Explorar gênero ${g.name}` : undefined}
                  style={({ pressed }) => [styles.chip, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.chipText}>{g.name}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>
      ) : null}
      <InlineOverview text={overview || 'Sinopse não disponível.'} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 28,
  },
  row: {
    paddingHorizontal: 20,
    paddingRight: 28,
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: palette.text,
  },
});
