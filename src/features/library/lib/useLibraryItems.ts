import { useQueries } from '@tanstack/react-query';
import { tmdb } from '@/src/data/api/endpoints';
import { queryKeys } from '@/src/data/queryClient';
import { usePreferences, type Bookmark } from '@/src/stores/preferences';
import type { MovieDetail, TvDetail } from '@/src/data/api/types';

export interface LibraryItem {
  bookmark: Bookmark;
  data: MovieDetail | TvDetail;
}

export function useLibraryItems(): { bookmarks: Bookmark[]; items: LibraryItem[] } {
  const bookmarks = usePreferences((s) => s.bookmarks);

  const queries = useQueries({
    queries: bookmarks.map((b) => ({
      queryKey:
        b.kind === 'movie' ? queryKeys.movies.detail(b.id) : queryKeys.tv.detail(b.id),
      queryFn: () => (b.kind === 'movie' ? tmdb.movies.detail(b.id) : tmdb.tv.detail(b.id)),
    })),
  });

  const items: LibraryItem[] = queries
    .map((q, i) => ({ data: q.data as MovieDetail | TvDetail | undefined, bookmark: bookmarks[i] }))
    .filter((x): x is LibraryItem => !!x.data);

  return { bookmarks, items };
}
