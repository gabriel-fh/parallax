import { useMemo } from 'react';
import { useItemsWatchProviders } from '@/src/data/queries';
import { useLibrary } from '@/src/stores/library';
import { usePreferences } from '@/src/stores/preferences';
import type { ProviderItem } from '@/src/data/api/types';
import type { LibraryListItem } from './useLibraryViewModel';

export interface WatchNowItem {
  item: LibraryListItem;
  /** Serviços do usuário em que o título está incluso (flatrate). */
  providers: ProviderItem[];
}

export interface WatchNowViewModel {
  loading: boolean;
  /** Usuário ainda não marcou quais serviços assina. */
  needsSetup: boolean;
  watchlistEmpty: boolean;
  available: WatchNowItem[];
  unavailableCount: number;
}

/** Limite de títulos consultados de uma vez (1 request por título, com cache). */
const MAX_ITEMS = 40;

export function useWatchNowViewModel(): WatchNowViewModel {
  const entries = useLibrary((s) => s.entries);
  const myProviderIds = usePreferences((s) => s.myProviderIds);
  const region = usePreferences((s) => s.watchRegion);

  const watchlist = useMemo<LibraryListItem[]>(
    () =>
      entries
        .filter((e) => e.watchlist)
        .sort((a, b) => b.addedAt - a.addedAt)
        .slice(0, MAX_ITEMS)
        .map((e) => ({ id: e.id, kind: e.kind, snapshot: e.snapshot, timestamp: e.addedAt })),
    [entries],
  );

  const needsSetup = myProviderIds.length === 0;

  const { results, isLoading } = useItemsWatchProviders(
    needsSetup ? [] : watchlist.map(({ id, kind }) => ({ id, kind })),
  );

  const available = useMemo<WatchNowItem[]>(() => {
    const mine = new Set(myProviderIds);
    return results.flatMap((result, index) => {
      const flatrate = result.data?.results?.[region]?.flatrate ?? [];
      const matched = flatrate.filter((p) => mine.has(p.provider_id));
      return matched.length > 0 ? [{ item: watchlist[index], providers: matched }] : [];
    });
  }, [results, myProviderIds, region, watchlist]);

  return {
    loading: isLoading,
    needsSetup,
    watchlistEmpty: watchlist.length === 0,
    available,
    unavailableCount: needsSetup || isLoading ? 0 : watchlist.length - available.length,
  };
}
