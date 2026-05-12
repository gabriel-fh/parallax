import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CastCard } from './CastCard';
import { SectionHeader } from './SectionHeader';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';
import type { CastMember, MediaKind } from '@/src/services/api/types';

interface Props {
  kind: MediaKind;
  id: number;
  cast: CastMember[];
  preview?: number;
}

export function CastSection({ kind, id, cast, preview = 10 }: Props) {
  if (!cast || cast.length === 0) return null;
  const visible = cast.slice(0, preview);
  const hasMore = cast.length > preview;

  const goToFull = () => router.push(`/cast/${kind}/${id}` as any);

  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader title="Elenco" count={`${cast.length}`} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
      >
        {visible.map((c) => {
          const role = c.character ?? '';
          return (
            <CastCard
              key={`${c.name}-${c.id}-${role}`}
              id={c.id}
              name={c.name}
              role={role}
              profilePath={c.profile_path}
            />
          );
        })}
        {hasMore ? (
          <Pressable onPress={goToFull} style={styles.moreCard}>
            <View style={styles.morePlus}>
              <Feather name="arrow-right" size={18} color={palette.text} />
            </View>
            <Text variant="small" style={{ marginTop: 10, color: palette.text }}>
              Ver todos
            </Text>
            <Text variant="monoSmall" style={{ marginTop: 2 }}>
              {cast.length - preview} mais
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {hasMore ? (
        <Pressable onPress={goToFull} style={styles.fullButton}>
          <Text variant="caption" style={{ color: palette.text }}>
            Ver elenco completo
          </Text>
          <Feather name="arrow-right" size={14} color={palette.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const CARD_SIZE = 110;
const CARD_IMAGE_HEIGHT = Math.round(CARD_SIZE * 1.5);

const styles = StyleSheet.create({
  moreCard: {
    width: CARD_SIZE,
    alignItems: 'flex-start',
  },
  morePlus: {
    width: CARD_SIZE,
    height: CARD_IMAGE_HEIGHT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
