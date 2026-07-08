import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { buildImageUrl } from '@/src/data/api/client';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';

interface Props {
  /** Backdrop do assistido mais recente — pano de fundo do cartão. */
  backdropPath: string | null;
  watchedCount: number;
}

/** Chamada para a Retrospectiva — cartão com o backdrop do último assistido. */
export function WrappedBanner({ backdropPath, watchedCount }: Props) {
  const imageUrl = buildImageUrl(backdropPath, 'w780');

  return (
    <Pressable
      onPress={() => router.push(routes.wrapped)}
      accessibilityRole="button"
      accessibilityLabel="Abrir Retrospectiva"
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[StyleSheet.absoluteFill, { opacity: 0.55 }]}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : null}
      <View style={styles.scrim} />

      <View style={styles.content}>
        <View style={{ flex: 1 }}>
          <Text variant="overline" style={{ color: palette.textSecondary }}>
            RETROSPECTIVA
          </Text>
          <Text variant="h2" style={{ marginTop: 4 }}>
            Sua jornada no cinema
          </Text>
          <Text variant="small" style={{ marginTop: 4 }}>
            {watchedCount} {watchedCount === 1 ? 'título assistido' : 'títulos assistidos'} — veja
            em números
          </Text>
        </View>
        <View style={styles.arrow}>
          <Feather name="arrow-right" size={16} color={palette.text} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.screen,
    marginTop: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    overflow: 'hidden',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: palette.scrim,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    padding: spacing.row + 4,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: palette.scrimSolid,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
