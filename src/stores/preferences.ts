import { create } from 'zustand';
import type { MediaKind } from '@/src/services/api/types';

type Bookmark = { id: number; kind: MediaKind; addedAt: number };

interface PreferencesState {
  mediaKind: MediaKind | 'all';
  setMediaKind: (kind: MediaKind | 'all') => void;
  bookmarks: Bookmark[];
  toggleBookmark: (id: number, kind: MediaKind) => void;
  hasBookmark: (id: number, kind: MediaKind) => boolean;
}

export const usePreferences = create<PreferencesState>((set, get) => ({
  mediaKind: 'all',
  setMediaKind: (mediaKind) => set({ mediaKind }),
  bookmarks: [],
  toggleBookmark: (id, kind) => {
    const existing = get().bookmarks.find((b) => b.id === id && b.kind === kind);
    if (existing) {
      set({
        bookmarks: get().bookmarks.filter((b) => !(b.id === id && b.kind === kind)),
      });
    } else {
      set({ bookmarks: [...get().bookmarks, { id, kind, addedAt: Date.now() }] });
    }
  },
  hasBookmark: (id, kind) =>
    !!get().bookmarks.find((b) => b.id === id && b.kind === kind),
}));
