import { ScrollView, View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { LibraryHeader } from './components/LibraryHeader';
import { LibraryStats } from './components/LibraryStats';
import { LibraryGrid } from './components/LibraryGrid';
import { LibraryEmpty } from './components/LibraryEmpty';
import { useLibraryItems } from './lib/useLibraryItems';

export function LibraryScreen() {
  const { bookmarks, items } = useLibraryItems();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
    >
      <LibraryHeader />
      <View style={{ marginTop: 22 }}>
        <LibraryStats bookmarks={bookmarks} />
      </View>
      {bookmarks.length === 0 ? <LibraryEmpty /> : <LibraryGrid items={items} />}
    </ScrollView>
  );
}
