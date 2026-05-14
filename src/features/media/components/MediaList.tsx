import { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { EmptyState, ErrorState } from '@/src/shared/ui';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

import { MediaSummaryRow } from './MediaSummaryRow';

type Item = MovieSummary | TvSummary;

interface Props<T extends Item> {
  kind: MediaKind;
  items: T[];
  loading: boolean;
  error: boolean;
  /** Stable header element rendered above the list. */
  header?: React.ReactNode;
  /** Pagination — omit when the list is fully local. */
  hasMore?: boolean;
  isFetchingMore?: boolean;
  onEndReached?: () => void;
  /** Custom key per row when there can be duplicates (e.g. credits with same id from cast + crew). */
  keyExtractor?: (item: T, index: number) => string;
  emptyTitle?: string;
}

export function MediaList<T extends Item>({
  kind,
  items,
  loading,
  error,
  header,
  hasMore,
  isFetchingMore,
  onEndReached,
  keyExtractor,
  emptyTitle = 'Nenhum título disponível.',
}: Props<T>) {
  const insets = useSafeAreaInsets();

  const renderItem = useCallback<ListRenderItem<T>>(
    ({ item }) => <MediaSummaryRow kind={kind} item={item} />,
    [kind],
  );

  const defaultKeyExtractor = useCallback(
    (item: T, index: number) => `${kind}-${item.id}-${index}`,
    [kind],
  );

  const handleEndReached = useCallback(() => {
    if (!hasMore || isFetchingMore || loading) return;
    onEndReached?.();
  }, [hasMore, isFetchingMore, loading, onEndReached]);

  if (error) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ErrorState />
      </View>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <EmptyState icon="film" title={emptyTitle} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor ?? defaultKeyExtractor}
      ListHeaderComponent={header as React.ReactElement | null}
      ListFooterComponent={
        isFetchingMore ? (
          <View style={styles.footer}>
            <ActivityIndicator color={palette.textSecondary} />
          </View>
        ) : null
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.6}
      contentContainerStyle={{
        paddingBottom: insets.bottom + 120,
      }}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={9}
      updateCellsBatchingPeriod={50}
    />
  );
}

const styles = StyleSheet.create({
  footer: { paddingVertical: 24, alignItems: 'center' },
});
