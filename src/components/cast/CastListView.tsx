import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/src/components/primitives/Text';
import { CastCard } from '@/src/components/media/CastCard';
import { palette } from '@/src/theme/tokens';

export interface CastMemberInput {
  id: number;
  name: string;
  role: string;
  profile_path: string | null;
}

interface Props {
  eyebrow: string;
  title: string;
  cast: CastMemberInput[];
  crew: CastMemberInput[];
  guests?: CastMemberInput[];
}

type SourceKind = 'cast' | 'crew' | 'guest';
type Tab = 'all' | 'cast' | 'crew' | 'guest';

type Member = CastMemberInput & { source: SourceKind };

const COLUMN_GAP = 14;
const ROW_GAP = 28;
const HORIZONTAL_PADDING = 20;
const COLUMNS = 2;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CAST_SIZE =
  (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;

const IMAGE_HEIGHT = Math.round(CAST_SIZE * 1.5);
const NAME_LINE_HEIGHT = 18;
const ROLE_LINE_HEIGHT = 16;
const CELL_HEIGHT = IMAGE_HEIGHT + 10 + NAME_LINE_HEIGHT + 2 + ROLE_LINE_HEIGHT * 2;

const SCROLL_THROTTLE_PX = 120;
const VIEWPORT_BUFFER = SCREEN_HEIGHT * 0.8;

export function CastListView({
  eyebrow,
  title,
  cast,
  crew,
  guests = [],
}: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('all');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);

  const tag = (arr: CastMemberInput[], source: SourceKind): Member[] =>
    arr.map((m) => ({ ...m, source }));

  const all: Member[] = useMemo(
    () => [...tag(cast, 'cast'), ...tag(guests, 'guest'), ...tag(crew, 'crew')],
    [cast, crew, guests],
  );

  const items: Member[] = useMemo(() => {
    switch (tab) {
      case 'cast':
        return tag(cast, 'cast');
      case 'crew':
        return tag(crew, 'crew');
      case 'guest':
        return tag(guests, 'guest');
      default:
        return all;
    }
  }, [tab, cast, crew, guests, all]);

  /* Pre-computed grid layout — absolutely positioned cells, no flex reflow. */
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

  /* Viewport tracking — re-render only on meaningful deltas. */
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
  const visibleBottom = scrollY + SCREEN_HEIGHT + VIEWPORT_BUFFER;

  const pills: { value: Tab; label: string; count: number }[] = useMemo(() => {
    const list: { value: Tab; label: string; count: number }[] = [
      { value: 'all', label: 'Tudo', count: all.length },
      { value: 'cast', label: 'Elenco', count: cast.length },
    ];
    if (guests.length > 0) {
      list.push({ value: 'guest', label: 'Participações', count: guests.length });
    }
    list.push({ value: 'crew', label: 'Equipe técnica', count: crew.length });
    return list.filter((p) => p.count > 0);
  }, [all, cast, crew, guests]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
          <Feather name="arrow-left" size={18} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text variant="small">{eyebrow}</Text>
          <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
            {title}
          </Text>
        </View>
      </View>

      <View style={styles.filtersWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          {pills.map((p) => {
            const active = p.value === tab;
            return (
              <Pressable
                key={p.value}
                onPress={() => setTab(p.value)}
                style={[
                  styles.pillBtn,
                  {
                    borderColor: active ? palette.text : palette.border,
                    backgroundColor: active ? palette.text : 'transparent',
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: 'SpaceGrotesk_500Medium',
                    fontSize: 12,
                    lineHeight: 14,
                    color: active ? palette.bg : palette.textSecondary,
                  }}
                >
                  {p.label}
                </Text>
                <Text
                  style={{
                    fontFamily: 'JetBrainsMono_400Regular',
                    fontSize: 10,
                    lineHeight: 12,
                    color: active ? palette.bg : palette.textMuted,
                    marginLeft: 6,
                  }}
                >
                  {p.count}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {items.length === 0 ? (
        <View style={{ width: '100%', paddingTop: 60, alignItems: 'center' }}>
          <Text variant="bodyMuted">Nenhum registro disponível.</Text>
        </View>
      ) : (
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
              const cellBottom = p.y + CELL_HEIGHT;
              const inView = cellBottom >= visibleTop && p.y <= visibleBottom;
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
      )}
    </View>
  );
}

const FILTER_BAR_HEIGHT = 56;
const PILL_HEIGHT = 32;

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  filtersWrap: {
    height: FILTER_BAR_HEIGHT,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  filtersContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
    height: FILTER_BAR_HEIGHT,
    gap: 8,
  },
  pillBtn: {
    height: PILL_HEIGHT,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeholder: {
    borderRadius: 12,
    backgroundColor: palette.card,
    opacity: 0.6,
  },
});
