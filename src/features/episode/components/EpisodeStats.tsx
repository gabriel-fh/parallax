import Animated, { FadeInDown } from 'react-native-reanimated';
import { StatGrid } from '@/src/shared/ui';
import { formatDate, formatRuntime, formatVotes } from '@/src/shared/lib';
import type { EpisodeDetail } from '@/src/data/api/types';

interface Props {
  episode: EpisodeDetail;
}

export function EpisodeStats({ episode }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(220).duration(420)}>
      <StatGrid
        items={[
          { label: 'Estreia', value: formatDate(episode.air_date) },
          { label: 'Duração', value: episode.runtime ? formatRuntime(episode.runtime) : '—' },
          { label: 'Votos', value: episode.vote_count > 0 ? formatVotes(episode.vote_count) : '—' },
          { label: 'Cód. produção', value: episode.production_code || '—' },
        ]}
      />
    </Animated.View>
  );
}
