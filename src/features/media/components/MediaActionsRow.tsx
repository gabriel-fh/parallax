import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text, type AppBottomSheetRef } from '@/src/shared/ui';
import { useLibraryActions } from '@/src/stores/useLibraryActions';
import { toast } from '@/src/stores/toast';
import type { MediaSnapshot } from '@/src/stores/library';
import type { MediaKind } from '@/src/data/api/types';

import { RatingSheet } from './RatingSheet';

interface Props {
  id: number;
  kind: MediaKind;
  snapshot: MediaSnapshot;
}

interface ActionCellProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  active: boolean;
  onPress: () => void;
}

function cellPress(action: () => void) {
  return () => {
    Haptics.selectionAsync().catch(() => {});
    action();
  };
}

const formatStars = (rating: number) => (rating / 2).toFixed(1).replace('.0', '');

export function MediaActionsRow({ id, kind, snapshot }: Props) {
  const lib = useLibraryActions(id, kind, snapshot);
  const ratingSheet = useRef<AppBottomSheetRef>(null);

  const onWatchlistPress = () => {
    const adding = !lib.watchlist;
    lib.toggleWatchlist();
    toast(adding ? 'Adicionado a quero ver' : 'Removido de quero ver', 'bookmark');
  };

  const onWatchedPress = () => {
    const adding = !lib.watched;
    lib.toggleWatched();
    if (adding) {
      toast('Marcado como assistido', 'check-circle');
      // já convida para dar a nota
      ratingSheet.current?.present();
    } else {
      toast('Desmarcado de assistidos', 'check-circle');
    }
  };

  const onFavoritePress = () => {
    const adding = !lib.favorite;
    lib.toggleFavorite();
    toast(adding ? 'Adicionado aos favoritos' : 'Removido dos favoritos', 'heart');
  };

  const cells: ActionCellProps[] = [
    {
      icon: 'bookmark',
      label: 'Quero ver',
      active: lib.watchlist,
      onPress: cellPress(onWatchlistPress),
    },
    {
      icon: 'check-circle',
      label: 'Assistido',
      active: lib.watched,
      onPress: cellPress(onWatchedPress),
    },
    {
      icon: 'heart',
      label: 'Favorito',
      active: lib.favorite,
      onPress: cellPress(onFavoritePress),
    },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {cells.map((cell) => (
          <Pressable
            key={cell.label}
            onPress={cell.onPress}
            accessibilityRole="button"
            accessibilityLabel={cell.label}
            style={({ pressed }) => [
              styles.cell,
              cell.active && styles.cellActive,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Feather
              name={cell.icon}
              size={17}
              color={cell.active ? palette.bg : palette.text}
            />
            <Text
              variant="caption"
              style={{ color: cell.active ? palette.bg : palette.textSecondary }}
            >
              {cell.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {lib.watched ? (
        <Animated.View entering={FadeIn.duration(240)}>
          <Pressable
            onPress={cellPress(() => ratingSheet.current?.present())}
            style={({ pressed }) => [styles.ratingRow, pressed && { opacity: 0.75 }]}
            accessibilityRole="button"
            accessibilityLabel="Editar sua nota"
          >
            <AntDesign
              name="star"
              size={13}
              color={lib.rating !== undefined ? palette.star : palette.textMuted}
            />
            {lib.rating !== undefined ? (
              <Text style={styles.ratingText}>
                Sua nota:{' '}
                <Text style={[styles.ratingText, { color: palette.star }]}>
                  {formatStars(lib.rating)}/5
                </Text>
              </Text>
            ) : (
              <Text style={styles.ratingText}>Dar sua nota</Text>
            )}
            <Feather name="edit-2" size={12} color={palette.textMuted} />
          </Pressable>
        </Animated.View>
      ) : null}

      <RatingSheet
        ref={ratingSheet}
        title={snapshot.title}
        rating={lib.rating}
        onChange={lib.setRating}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: spacing.screen,
    marginTop: spacing.block,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.gap,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  cellActive: {
    backgroundColor: palette.text,
    borderColor: palette.text,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gap,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  ratingText: {
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 16,
    color: palette.textSecondary,
  },
});
