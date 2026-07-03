import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import ReanimatedSwipeable, {
  SwipeDirection,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { buildImageUrl } from '@/src/data/api/client';
import { formatRelativeTime, formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { LibraryListItem } from '../lib/useLibraryViewModel';

interface Props {
  item: LibraryListItem;
  /** Chamado quando o swipe para a esquerda completa — exclui do histórico. */
  onRemove: () => void;
}

const { width: SCREEN_W } = Dimensions.get('window');
const POSTER_W = 52;
const POSTER_H = Math.round(POSTER_W * 1.5);
/** Deslocamento que confirma a exclusão (haptic) — soltar depois dele exclui. */
const DELETE_THRESHOLD = SCREEN_W * 0.28;

const fireHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};

/** Linha do histórico — swipe para a esquerda revela e confirma a exclusão. */
export function HistoryRow({ item, onRemove }: Props) {
  const poster = buildImageUrl(item.snapshot.posterPath, 'w185');

  return (
    <ReanimatedSwipeable
      friction={1}
      overshootFriction={1}
      rightThreshold={DELETE_THRESHOLD}
      renderRightActions={() => (
        <View style={styles.deleteBg}>
          <Feather name="trash-2" size={18} color={palette.text} />
        </View>
      )}
      onSwipeableWillOpen={(direction) => {
        if (direction === SwipeDirection.LEFT) fireHaptic();
      }}
      onSwipeableOpen={(direction) => {
        if (direction === SwipeDirection.LEFT) onRemove();
      }}
    >
      <Pressable
        onPress={() =>
          router.push(item.kind === 'tv' ? routes.tv(item.id) : routes.movie(item.id))
        }
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.posterFrame}>
          {poster ? (
            <Image
              source={{ uri: poster }}
              style={styles.poster}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={`history-${item.kind}-${item.id}`}
            />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Feather name="film" size={16} color={palette.textMuted} />
            </View>
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>
            {item.snapshot.title}
          </Text>
          <Text variant="monoSmall" style={{ marginTop: 3 }}>
            {item.kind === 'movie' ? 'Filme' : 'Série'} · {formatYear(item.snapshot.date)}
          </Text>
        </View>

        <Text variant="monoSmall" style={{ color: palette.textMuted }}>
          {formatRelativeTime(item.timestamp)}
        </Text>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  deleteBg: {
    /* Largura total: o painel de ação cobre a linha inteira, então "abrir"
       o swipe empurra a linha para fora da tela antes de excluí-la. */
    width: SCREEN_W,
    backgroundColor: palette.danger,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: spacing.screen + spacing.row,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    paddingHorizontal: spacing.screen,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    backgroundColor: palette.bg,
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  title: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    lineHeight: 18,
    color: palette.text,
    letterSpacing: -0.2,
  },
});
