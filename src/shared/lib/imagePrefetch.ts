/**
 * Image prefetch & placeholder bridge between list cards and detail screens.
 *
 * Cards call `rememberPlaceholder(kind, id, urls)` on press with an ordered
 * list of low-res URLs they'd like the detail screen to show as placeholder.
 * The order is "preferred first, fallback last":
 *
 *   rememberPlaceholder('movie', id, [backdropSmall, posterCached])
 *
 * The detail screen calls `getPlaceholder(kind, id)` and feeds the array
 * straight into `expo-image`'s `placeholder` prop. expo-image resolves the
 * array on the native side; whichever URL is in the cache renders first.
 *
 * `prefetchImages(...)` warms the cache for URLs the next screen will request
 * (both placeholder candidates AND the hi-res source) — fire on press, before
 * `router.push`, so downloads run in parallel with navigation.
 */
import { Image } from 'expo-image';

export type PlaceholderKind =
  | 'movie'
  | 'tv'
  | 'person'
  | 'collection'
  | 'company'
  | 'season'
  | 'episode';

const MAX_ENTRIES = 200;
const placeholders = new Map<string, string[]>();

function key(kind: PlaceholderKind, id: number | string): string {
  return `${kind}-${id}`;
}

function clean(urls: (string | null | undefined)[]): string[] {
  return urls.filter(
    (u): u is string => typeof u === 'string' && u.length > 0,
  );
}

export function rememberPlaceholder(
  kind: PlaceholderKind,
  id: number | string,
  urls: string | (string | null | undefined)[] | null | undefined,
): void {
  const list = clean(Array.isArray(urls) ? urls : [urls]);
  if (!list.length) return;
  const k = key(kind, id);
  if (placeholders.has(k)) placeholders.delete(k);
  placeholders.set(k, list);
  if (placeholders.size > MAX_ENTRIES) {
    const oldest = placeholders.keys().next().value;
    if (oldest) placeholders.delete(oldest);
  }
}

export function getPlaceholder(
  kind: PlaceholderKind,
  id: number | string,
): string[] {
  return placeholders.get(key(kind, id)) ?? [];
}

export function prefetchImages(urls: (string | null | undefined)[]): void {
  const valid = clean(urls);
  if (valid.length) void Image.prefetch(valid, 'memory-disk');
}

/**
 * Picks the placeholder array and transition duration for a hero image.
 *
 * If the source URL itself was previously remembered, it's a guaranteed cache
 * hit — we skip the placeholder entirely and disable the transition so the
 * image pops in instantly. Otherwise we return the remembered URLs (minus the
 * source) plus a short fade for the cache-miss case.
 *
 * This avoids the visible cross-fade flicker when source and placeholder are
 * the same URL (which expo-image still animates between, even with identical
 * pixels, on the first mount before the memory cache is warm).
 */
export function resolveHeroImage(
  kind: PlaceholderKind,
  id: number | string,
  sourceUrl: string | null | undefined,
): { placeholder: string[] | undefined; transition: number } {
  const list = getPlaceholder(kind, id);
  if (sourceUrl && list.includes(sourceUrl)) {
    return { placeholder: undefined, transition: 0 };
  }
  const filtered = sourceUrl ? list.filter((u) => u !== sourceUrl) : list;
  return {
    placeholder: filtered.length > 0 ? filtered : undefined,
    transition: 120,
  };
}
