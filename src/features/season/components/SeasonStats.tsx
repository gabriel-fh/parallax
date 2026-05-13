import Animated, { FadeInDown } from 'react-native-reanimated';
import { StatGrid } from '@/src/shared/ui';
import { formatDate, formatRuntime } from '@/src/shared/lib';
import type { SeasonDetail } from '@/src/data/api/types';

interface Props {
  season: SeasonDetail;
}

export function SeasonStats({ season }: Props) {
  const totalRuntime = season.episodes.reduce((s, e) => s + (e.runtime ?? 0), 0);
  const finale = season.episodes[season.episodes.length - 1]?.air_date ?? null;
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
