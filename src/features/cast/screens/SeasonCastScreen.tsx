import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { useSeasonParams } from '@/src/shared/lib';
import { CastListView } from '../CastListView';
import { useSeasonCastList } from '../lib/useSeasonCastList';

export function SeasonCastScreen() {
  const { tvId, seasonNumber } = useSeasonParams();
  const vm = useSeasonCastList(tvId, seasonNumber);

  if (vm.loading) return <LoadingScreen variant="list" />;
  if (vm.error) return <ErrorState />;

  return (
    <CastListView
      eyebrow={vm.showName}
      title={`Elenco da temporada ${seasonNumber}`}
      cast={vm.cast}
      crew={vm.crew}
    />
  );
}
