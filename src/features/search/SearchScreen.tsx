import { ScrollView } from 'react-native';
import { palette } from '@/src/shared/theme';
import { SearchHeader } from './components/SearchHeader';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { SearchDiscover } from './components/SearchDiscover';
import { useSearch } from './lib/useSearch';

export function SearchScreen() {
  const { query, setQuery, isSearching, loading, error, items } = useSearch();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <SearchHeader />
      <SearchBar value={query} onChange={setQuery} />
      {isSearching ? (
        <SearchResults loading={loading} error={error} data={items} />
      ) : (
        <SearchDiscover />
      )}
    </ScrollView>
  );
}
