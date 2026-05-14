import { ScrollView, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { SearchHeader } from './components/SearchHeader';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { SearchDiscover } from './components/SearchDiscover';
import { useSearch } from './lib/useSearch';

export function SearchScreen() {
  const {
    query,
    setQuery,
    debouncedQuery,
    isSearching,
    loading,
    error,
    items,
    hasMore,
    isFetchingMore,
    fetchMore,
  } = useSearch();

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <SearchHeader />
      <SearchBar value={query} onChange={setQuery} />
      {isSearching ? (
        <SearchResults
          loading={loading}
          error={error}
          data={items}
          hasMore={hasMore}
          isFetchingMore={isFetchingMore}
          onEndReached={fetchMore}
          resetKey={debouncedQuery}
        />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <SearchDiscover />
        </ScrollView>
      )}
    </View>
  );
}
