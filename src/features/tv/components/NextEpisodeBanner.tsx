import { StyleSheet, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { formatDate, padTwo } from '@/src/shared/lib';
import type { EpisodeSummary } from '@/src/data/api/types';

interface Props {
  episode: EpisodeSummary;
}

export function NextEpisodeBanner({ episode }: Props) {
  return (
    <View style={styles.box}>
      <Text variant="overline">Próximo episódio</Text>
      <Text variant="h3" style={{ marginTop: 6 }}>
        S{padTwo(episode.season_number)}E{padTwo(episode.episode_number)} · {episode.name}
      </Text>
      <Text variant="small" style={{ marginTop: 6 }}>
        {formatDate(episode.air_date)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
});
