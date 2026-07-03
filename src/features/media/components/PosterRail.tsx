import { FlatList, StyleSheet, View } from 'react-native';
import { PosterCard } from './PosterCard';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

interface Props {
  data: (MovieSummary | TvSummary)[];
  kind: MediaKind;
  ranked?: boolean;
  posterWidth?: number;
}

/** Largura padrão dos posters em trilhos (Home, Perfil, Busca, …). */
export const RAIL_POSTER_WIDTH = 135;

export function PosterRail({ data, kind, ranked, posterWidth = RAIL_POSTER_WIDTH }: Props) {
  const items = data.slice(0, 20);
  return (
    <FlatList
      horizontal
      data={items}
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => `${kind}-${item.id}`}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={{ width: 0 }} />}
      removeClippedSubviews={false}
      windowSize={items.length + 2}
      initialNumToRender={items.length}
      maxToRenderPerBatch={items.length}
      renderItem={({ item, index }) => {
        const title =
          kind === 'movie' ? (item as MovieSummary).title : (item as TvSummary).name;
        const date =
          kind === 'movie'
            ? (item as MovieSummary).release_date
            : (item as TvSummary).first_air_date;
        return (
          <PosterCard
            id={item.id}
            kind={kind}
            title={title}
            posterPath={item.poster_path}
            backdropPath={item.backdrop_path}
            year={date}
            rating={item.vote_average}
            rank={ranked ? index + 1 : undefined}
            width={posterWidth}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 6,
    paddingTop: 4,
    paddingRight: 28,
  },
});
