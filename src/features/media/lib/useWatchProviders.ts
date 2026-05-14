import { useMemo } from 'react';
import type { ProviderItem, WatchProviders } from '@/src/data/api/types';

interface Options {
  region?: string;
  fallbackRegion?: string;
  max?: number;
}

export interface WatchProvidersViewModel {
  list: ProviderItem[];
  hasAny: boolean;
}

const DEFAULTS: Required<Options> = {
  region: 'BR',
  fallbackRegion: 'US',
  max: 8,
};

export function useWatchProviders(
  providers?: WatchProviders,
  options: Options = {},
): WatchProvidersViewModel {
  const { region, fallbackRegion, max } = { ...DEFAULTS, ...options };
  return useMemo(() => {
    const entry =
      providers?.results?.[region] ?? providers?.results?.[fallbackRegion] ?? null;
    if (!entry) return { list: [], hasAny: false };
    const list = (entry.flatrate ?? entry.rent ?? entry.buy ?? entry.free ?? []).slice(0, max);
    return { list, hasAny: list.length > 0 };
  }, [providers, region, fallbackRegion, max]);
}
