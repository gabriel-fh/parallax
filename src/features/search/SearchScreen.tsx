import { useState } from 'react';
import { ScrollView } from 'react-native';
import { palette } from '@/src/shared/theme';
import { useSearchMulti } from '@/src/data/queries';
import { SearchHeader } from './components/SearchHeader';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { SearchDiscover } from './components/SearchDiscover';
import { useDebouncedValue } from './lib/useDebounced';

export function SearchScreen() {
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 350);

  const results = useSearchMulti(debounced);
  const isSearching = debounced.trim().length >= 2;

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
        <SearchResults
          loading={results.isLoading}
          error={results.isError}
          data={results.data?.results ?? []}
        />
      ) : (
        <SearchDiscover />
      )}
    </ScrollView>
  );
}
