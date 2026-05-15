import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs = 350, flush = false): T {
  const [debounced, setDebounced] = useState(value);

  /* When `flush` is true, sync to the latest value during render instead of
     scheduling a timer. A timer-based flush (even at 0ms) can be cancelled by
     the next render's effect cleanup if `value` changes again before the
     timer fires — leaving the previous debounced value in place and causing
     stale UI (e.g. previous search results flashing after the X button). */
  if (flush && debounced !== value) {
    setDebounced(value);
  }

  useEffect(() => {
    if (flush) return;
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs, flush]);

  return debounced;
}
