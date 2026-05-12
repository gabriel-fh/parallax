import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/src/components/primitives/Text';
import { CastCard } from '@/src/components/media/CastCard';
import { ErrorState } from '@/src/components/media/ErrorState';
import { useMovieDetail } from '@/src/hooks/queries/useMovies';
import { useTvDetail } from '@/src/hooks/queries/useTv';
import { palette } from '@/src/theme/tokens';
import type { CastMember, CrewMember } from '@/src/services/api/types';

const COLUMN_GAP = 14;
const HORIZONTAL_PADDING = 20;
const COLUMNS = 2;
const { width: WIDTH } = Dimensions.get('window');
const CAST_SIZE =
  (WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;

type Tab = 'all' | 'cast' | 'crew';

type UnifiedMember = {
  id: number;
  name: string;
  role: string;
  profile_path: string | null;
  source: 'cast' | 'crew';
};

function castRole(member: any): string {
  return member.character ?? member.roles?.[0]?.character ?? '';
}

function crewRole(member: any): string {
  return member.job ?? member.jobs?.[0]?.job ?? member.department ?? '';
}

export default function CastScreen() {
  const insets = useSafeAreaInsets();
  const { kind, id } = useLocalSearchParams<{ kind: 'movie' | 'tv'; id: string }>();
  const numId = Number(id);
  const [tab, setTab] = useState<Tab>('all');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);

  const movie = useMovieDetail(kind === 'movie' ? numId : undefined);
  const tv = useTvDetail(kind === 'tv' ? numId : undefined);
  const data = kind === 'movie' ? movie.data : tv.data;
  const isLoading = kind === 'movie' ? movie.isLoading : tv.isLoading;
  const isError = kind === 'movie' ? movie.isError : tv.isError;

  const credits = useMemo(() => {
    if (!data) return null;
    if (kind === 'tv') {
      return (data as any).aggregate_credits ?? (data as any).credits ?? null;
    }
    return (data as any).credits ?? null;
  }, [data, kind]);

  const cast: CastMember[] = credits?.cast ?? [];
  const crew: CrewMember[] = credits?.crew ?? [];

  const unified: UnifiedMember[] = useMemo(() => {
    const c: UnifiedMember[] = cast.map((m: any) => ({
      id: m.id,
      name: m.name,
      role: castRole(m),
      profile_path: m.profile_path,
      source: 'cast',
    }));
    const cr: UnifiedMember[] = crew.map((m: any) => ({
      id: m.id,
      name: m.name,
      role: crewRole(m),
      profile_path: m.profile_path,
      source: 'crew',
    }));
    return [...c, ...cr];
  }, [cast, crew]);

  const items: UnifiedMember[] = useMemo(() => {
    if (tab === 'cast')
      return cast.map((m: any) => ({
        id: m.id,
        name: m.name,
        role: castRole(m),
        profile_path: m.profile_path,
        source: 'cast' as const,
      }));
    if (tab === 'crew')
      return crew.map((m: any) => ({
        id: m.id,
        name: m.name,
        role: crewRole(m),
        profile_path: m.profile_path,
        source: 'crew' as const,
      }));
    return unified;
  }, [tab, cast, crew, unified]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text variant="small">Carregando…</Text>
      </View>
    );
  }
  if (isError || !data) return <ErrorState />;

  const title = kind === 'movie' ? (data as any).title : (data as any).name;

  const pills: { value: Tab; label: string; count: number }[] = [
    { value: 'all', label: 'Tudo', count: unified.length },
    { value: 'cast', label: 'Elenco', count: cast.length },
    { value: 'crew', label: 'Equipe técnica', count: crew.length },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
          <Feather name="arrow-left" size={18} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text variant="small">Equipe completa</Text>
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

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: HORIZONTAL_PADDING, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {items.map((m) => (
            <View key={`${m.name}-${m.id}-${m.role}-${m.source}`} style={styles.cell}>
              <CastCard
                id={m.id}
                name={m.name}
                role={m.role}
                profilePath={m.profile_path}
                size={CAST_SIZE}
              />
            </View>
          ))}
          {items.length === 0 ? (
            <View style={{ width: '100%', paddingTop: 60, alignItems: 'center' }}>
              <Text variant="bodyMuted">Nenhum registro disponível.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const FILTER_BAR_HEIGHT = 56;
const PILL_HEIGHT = 32;

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' },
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 18,
    columnGap: COLUMN_GAP,
    rowGap: 28,
  },
  cell: { width: CAST_SIZE },
});
