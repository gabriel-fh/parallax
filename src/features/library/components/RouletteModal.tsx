import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { buildImageUrl } from '@/src/data/api/client';
import { formatYear, routes } from '@/src/shared/lib';
import { palette, radii, spacing } from '@/src/shared/theme';
import { IconButton, Text } from '@/src/shared/ui';
import type { LibraryListItem } from '../lib/useLibraryViewModel';

interface Props {
  visible: boolean;
  items: LibraryListItem[];
  onClose: () => void;
}

const POSTER_W = 168;
const POSTER_H = Math.round(POSTER_W * 1.5);

/** Roleta "não sei o que assistir" — sorteia um título da lista. */
export function RouletteModal({ visible, items, onClose }: Props) {
  const [current, setCurrent] = useState<LibraryListItem | undefined>();
  const [settled, setSettled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const spin = useCallback(() => {
    if (items.length === 0) return;
    stop();
    setSettled(false);
    const totalSteps = 14 + Math.floor(Math.random() * 6);
    let step = 0;

    const tick = () => {
      step += 1;
      setCurrent(items[Math.floor(Math.random() * items.length)]);
      Haptics.selectionAsync().catch(() => {});
      if (step < totalSteps) {
        // desacelera progressivamente, como uma roleta de verdade
        timer.current = setTimeout(tick, 40 + step * step * 1.4);
      } else {
        setSettled(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    };
    tick();
  }, [items, stop]);

  useEffect(() => {
    if (visible) spin();
    else stop();
    return stop;
  }, [visible, spin, stop]);

  const openDetail = () => {
    if (!current) return;
    onClose();
    router.push(current.kind === 'tv' ? routes.tv(current.id) : routes.movie(current.id));
  };

  const poster = buildImageUrl(current?.snapshot.posterPath, 'w500');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.scrim}>
        <View style={styles.closeBtn}>
          <IconButton icon="x" variant="translucent" onPress={onClose} accessibilityLabel="Fechar" />
        </View>

        <Text variant="overline">ROLETA</Text>
        <Text variant="h2" style={{ marginTop: 6 }}>
          {settled ? 'Que tal este?' : 'Sorteando…'}
        </Text>

        <View style={styles.posterFrame}>
          {poster ? (
            <Image
              source={{ uri: poster }}
              style={styles.poster}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={0}
            />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Feather name="film" size={36} color={palette.textMuted} />
            </View>
          )}
        </View>

        {settled && current ? (
          <Animated.View entering={FadeInDown.duration(320)} style={styles.result}>
            <Text variant="h3" numberOfLines={2} style={{ textAlign: 'center' }}>
              {current.snapshot.title}
            </Text>
            <Text variant="mono" style={{ marginTop: 4 }}>
              {current.kind === 'movie' ? 'Filme' : 'Série'} · {formatYear(current.snapshot.date)}
            </Text>

            <View style={styles.actions}>
              <Pressable onPress={spin} style={styles.secondaryBtn} accessibilityRole="button">
                <Feather name="refresh-cw" size={14} color={palette.text} />
                <Text variant="caption" style={{ color: palette.text }}>
                  De novo
                </Text>
              </Pressable>
              <Pressable onPress={openDetail} style={styles.primaryBtn} accessibilityRole="button">
                <Text variant="caption" style={{ color: palette.bg }}>
                  Abrir ficha
                </Text>
                <Feather name="arrow-right" size={14} color={palette.bg} />
              </Pressable>
            </View>
          </Animated.View>
        ) : (
          <View style={styles.result} />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: palette.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.screen,
  },
  closeBtn: {
    position: 'absolute',
    top: 60,
    right: spacing.screen,
  },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    marginTop: spacing.block,
  },
  poster: { width: '100%', height: '100%' },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  result: {
    alignItems: 'center',
    marginTop: spacing.block,
    minHeight: 120,
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.gap + 4,
    marginTop: spacing.block,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.text,
    paddingHorizontal: spacing.screen,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    paddingHorizontal: spacing.screen,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
});
