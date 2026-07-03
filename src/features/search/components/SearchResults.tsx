import { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { EmptyState, ErrorState, Text } from '@/src/shared/ui';
import { useTabScrollToTop } from '@/src/stores/tabScroll';
import type { TrendingItem } from '@/src/data/api/types';

import { SearchResultRow } from './SearchResultRow';
import { SearchResultSkeleton } from './SearchResultSkeleton';

interface Props {
  loading: boolean;
  error: boolean;
  data: TrendingItem[];
  hasMore: boolean;
  isFetchingMore: boolean;
  onEndReached: () => void;
  /** Used to scroll back to top when the active query changes. */
  resetKey: string;
}

function keyExtractor(item: TrendingItem) {
  return `${item.media_type}-${item.id}`;
}

const renderItem: ListRenderItem<TrendingItem> = ({ item }) => (
  <SearchResultRow item={item} />
);

const ITEM_SEPARATOR = () => <View style={styles.separator} />;

export function SearchResults({
  loading,
  error,
  data,
  hasMore,
  isFetchingMore,
  onEndReached,
  resetKey,
}: Props) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<TrendingItem>>(null);

  useTabScrollToTop('search', () =>
    listRef.current?.scrollToOffset({ offset: 0, animated: true }),
  );

  /* Scroll back to top when the search term changes so users always see the
     first results for their new query — even though we keep the previous data
     visible via `placeholderData: keepPreviousData` to avoid flicker. */
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resetKey]);

  /* Guard against duplicate fires while a fetch is already in flight or
     when there's nothing else to load — FlatList can call this repeatedly
     near the bottom. */
  const handleEndReached = useCallback(() => {
    if (!hasMore || isFetchingMore || loading) return;
    onEndReached();
  }, [hasMore, isFetchingMore, loading, onEndReached]);

  if (error) return <ErrorState />;
  if (loading && data.length === 0) {
    return (
      <View style={styles.skeletonContainer}>
        {Array.from({ length: 7 }).map((_, i) => (
          <SearchResultSkeleton key={i} opacity={1 - i * 0.1} />
        ))}
      </View>
    );
  }
  if (!loading && data.length === 0) {
    return (
      <EmptyState
        icon="search"
        title="Nenhum resultado"
        description="Tente outra busca ou explore por gênero."
      />
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ItemSeparatorComponent={ITEM_SEPARATOR}
      ListHeaderComponent={
        <Text variant="small" style={styles.count}>
          {data.length} resultado{data.length === 1 ? '' : 's'}
          {hasMore ? '+' : ''}
        </Text>
      }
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
        paddingTop: 22,
        paddingHorizontal: 20,
        paddingBottom: insets.bottom + 140,
      }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      removeClippedSubviews
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
      updateCellsBatchingPeriod={50}
    />
  );
}

const styles = StyleSheet.create({
  count: { marginBottom: 12 },
  separator: { height: 8 },
  footer: { paddingVertical: 20, alignItems: 'center' },
  skeletonContainer: { paddingTop: 22, paddingHorizontal: 20, gap: 8 },
});
