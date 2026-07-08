import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import ReanimatedSwipeable, {
  SwipeDirection,
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { buildImageUrl } from '@/src/data/api/client';
import { formatRelativeTime, formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { LibraryListItem } from '../lib/useLibraryViewModel';

interface Props {
  item: LibraryListItem;
  /** Chamado ao tocar no botão de exclusão revelado pelo swipe. */
  onRemove: () => void;
}

const POSTER_W = 52;
const POSTER_H = Math.round(POSTER_W * 1.5);
/** Largura do botão de exclusão — o quanto a linha se desloca ao arrastar. */
const ACTION_W = 84;

const fireHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};

/** Linha do histórico — arrastar para a esquerda revela o botão de excluir; só apaga ao tocá-lo. */
export function HistoryRow({ item, onRemove }: Props) {
  const poster = buildImageUrl(item.snapshot.posterPath, 'w185');

  return (
    <ReanimatedSwipeable
      overshootRight={false}
      onSwipeableWillOpen={(direction) => {
        if (direction === SwipeDirection.LEFT) fireHaptic();
      }}
      renderRightActions={(_progress, _translation, swipeable: SwipeableMethods) => (
        <Pressable
          onPress={() => {
            swipeable.close();
            onRemove();
          }}
          accessibilityRole="button"
          accessibilityLabel="Excluir do histórico"
          style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.85 }]}
        >
          <Feather name="trash-2" size={18} color={palette.text} />
        </Pressable>
      )}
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
  deleteBtn: {
    width: ACTION_W,
    backgroundColor: palette.danger,
    alignItems: 'center',
    justifyContent: 'center',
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
