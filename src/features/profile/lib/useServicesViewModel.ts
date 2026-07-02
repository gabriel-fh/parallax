import { useMemo } from 'react';
import { useProviderList } from '@/src/data/queries';
import { usePreferences } from '@/src/stores/preferences';
import type { ProviderItem } from '@/src/data/api/types';

export interface ServicesViewModel {
  loading: boolean;
  providers: ProviderItem[];
  myProviderIds: number[];
  toggleProvider: (id: number) => void;
  watchRegion: string;
  setWatchRegion: (region: string) => void;
}

const MAX_SERVICES = 24;

export function useServicesViewModel(): ServicesViewModel {
  const myProviderIds = usePreferences((s) => s.myProviderIds);
  const toggleProvider = usePreferences((s) => s.toggleProvider);
  const watchRegion = usePreferences((s) => s.watchRegion);
  const setWatchRegion = usePreferences((s) => s.setWatchRegion);

  const providerList = useProviderList('movie', watchRegion);

  const providers = useMemo(
    () =>
      (providerList.data?.results ?? [])
        .slice()
        .sort((a, b) => a.display_priority - b.display_priority)
        .slice(0, MAX_SERVICES),
    [providerList.data],
  );

  return {
    loading: providerList.isLoading,
    providers,
    myProviderIds,
    toggleProvider,
    watchRegion,
    setWatchRegion,
  };
}
