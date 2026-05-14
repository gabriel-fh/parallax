import Animated, { FadeInDown } from 'react-native-reanimated';
import { StatGrid } from '@/src/shared/ui';
import { formatDate, formatRuntime } from '@/src/shared/lib';
import { useSeasonAggregates } from '../lib/useSeasonAverages';
import type { SeasonDetail } from '@/src/data/api/types';

interface Props {
  season: SeasonDetail;
}

export function SeasonStats({ season }: Props) {
  const { totalRuntime, finale } = useSeasonAggregates(season.episodes);
  return (
    <Animated.View entering={FadeInDown.delay(220).duration(420)}>
      <StatGrid
        items={[
          { label: 'Estreia', value: formatDate(season.air_date) },
          { label: 'Final', value: formatDate(finale) },
          { label: 'Episódios', value: String(season.episodes.length) },
          { label: 'Duração total', value: totalRuntime > 0 ? formatRuntime(totalRuntime) : '—' },
        ]}
      />
    </Animated.View>
  );
}
