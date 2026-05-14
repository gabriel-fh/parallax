import { StyleSheet, View } from 'react-native';
import { Chip } from '@/src/shared/ui';
import { InlineOverview } from './InlineOverview';
import type { Genre } from '@/src/data/api/types';

interface Props {
  overview: string;
  genres?: Genre[];
}

export function OverviewBlock({ overview, genres }: Props) {
  return (
    <View>
      {genres && genres.length > 0 ? (
        <View style={styles.genres}>
          {genres.map((g) => (
            <Chip key={g.id} label={g.name} variant="outline" />
          ))}
        </View>
      ) : null}
      <InlineOverview text={overview || 'Sinopse não disponível.'} />
    </View>
  );
}

const styles = StyleSheet.create({
  genres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 20,
    marginTop: 32,
  },
});
