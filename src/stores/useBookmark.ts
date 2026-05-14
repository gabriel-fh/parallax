import { useCallback } from 'react';
import { usePreferences } from './preferences';
import type { MediaKind } from '@/src/data/api/types';

export function useBookmark(id: number, kind: MediaKind): [boolean, () => void] {
  const bookmarked = usePreferences((s) => s.hasBookmark(id, kind));
  const toggle = usePreferences((s) => s.toggleBookmark);
  const onToggle = useCallback(() => toggle(id, kind), [toggle, id, kind]);
  return [bookmarked, onToggle];
}
