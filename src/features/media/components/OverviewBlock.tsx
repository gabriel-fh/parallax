import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Chip, Text } from '@/src/shared/ui';
import type { Genre } from '@/src/data/api/types';

interface Props {
  overview: string;
  genres?: Genre[];
}

export function OverviewBlock({ overview, genres }: Props) {
  return (
    <View style={styles.wrapper}>
      {genres && genres.length > 0 ? (
        <View style={styles.genres}>
          {genres.map((g) => (
            <Chip key={g.id} label={g.name} variant="outline" />
          ))}
        </View>
      ) : null}
      <Text variant="body" style={[styles.body, { color: palette.textSecondary }]}>
        {overview || 'Sinopse não disponível.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, marginTop: 32 },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 18 },
  body: { fontSize: 15, lineHeight: 24 },
});
