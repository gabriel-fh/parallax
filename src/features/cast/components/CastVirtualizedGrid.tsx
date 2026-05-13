import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { palette } from '@/src/shared/theme';
import { CastCard } from '@/src/features/media';
import {
  CAST_SIZE,
  CELL_HEIGHT,
  COLUMN_GAP,
  COLUMNS,
  HORIZONTAL_PADDING,
  IMAGE_HEIGHT,
  ROW_GAP,
  SCREEN_HEIGHT_PX,
  SCROLL_THROTTLE_PX,
  VIEWPORT_BUFFER,
} from '../lib/grid';
import type { TaggedMember } from '../lib/types';

interface Props {
  items: TaggedMember[];
  resetSignal: unknown;
}

export function CastVirtualizedGrid({ items, resetSignal }: Props) {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [resetSignal]);

  const { placed, totalHeight } = useMemo(() => {
    const arr = items.map((m, i) => {
      const col = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      return {
        member: m,
        flatIndex: i,
        x: col * (CAST_SIZE + COLUMN_GAP),
        y: row * (CELL_HEIGHT + ROW_GAP),
      };
    });
    const rows = Math.ceil(items.length / COLUMNS);
    const height = rows > 0 ? rows * CELL_HEIGHT + (rows - 1) * ROW_GAP : 0;
    return { placed: arr, totalHeight: height };
  }, [items]);

  const [scrollY, setScrollY] = useState(0);
  const lastY = useRef(0);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (Math.abs(y - lastY.current) > SCROLL_THROTTLE_PX) {
      lastY.current = y;
      setScrollY(y);
    }
  }, []);
  const visibleTop = scrollY - VIEWPORT_BUFFER;
  const visibleBottom = scrollY + SCREEN_HEIGHT_PX + VIEWPORT_BUFFER;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      onScroll={onScroll}
      scrollEventThrottle={32}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews
      contentContainerStyle={{
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: 18,
        paddingBottom: 140,
      }}
    >
      <View style={{ height: totalHeight, position: 'relative' }}>
        {placed.map((p) => {
          const inView = p.y + CELL_HEIGHT >= visibleTop && p.y <= visibleBottom;
          const m = p.member;
          return (
            <View
              key={`${m.source}-${m.id}-${m.role}-${p.flatIndex}`}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: CAST_SIZE,
                height: CELL_HEIGHT,
              }}
            >
              {inView ? (
                <CastCard
                  id={m.id}
                  name={m.name}
                  role={m.role}
                  profilePath={m.profile_path}
                  size={CAST_SIZE}
                />
              ) : (
                <View
                  style={[
                    styles.placeholder,
                    { width: CAST_SIZE, height: IMAGE_HEIGHT },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    borderRadius: 12,
    backgroundColor: palette.card,
    opacity: 0.6,
  },
});
