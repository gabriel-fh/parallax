import { ErrorState, LoadingScreen } from '@/src/shared/ui';
import { useKindIdParams } from '@/src/shared/lib';
import { CastListView } from '../CastListView';
import { useMediaCastList } from '../lib/useMediaCastList';

export function MediaCastScreen() {
  const { kind, id } = useKindIdParams<'movie' | 'tv'>();
  const vm = useMediaCastList(kind, id);

  if (vm.loading) return <LoadingScreen variant="list" />;
  if (vm.error) return <ErrorState />;

  return (
    <CastListView eyebrow="Equipe completa" title={vm.title} cast={vm.cast} crew={vm.crew} />
  );
}
