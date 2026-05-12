import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text } from '@/src/components/primitives/Text';
import { SectionHeader } from './SectionHeader';
import { MasonryGallery } from './MasonryGallery';
import { palette } from '@/src/theme/tokens';
import type { ImageItem, MediaKind } from '@/src/services/api/types';

interface Props {
  kind: MediaKind | 'person';
  id: number;
  /** All images (backdrops + posters + logos + profiles + stills) for "see all" */
  allImages: ImageItem[];
  /** A small preview to render inside the detail screen */
  previewCount?: number;
}

export function GallerySection({ kind, id, allImages, previewCount = 6 }: Props) {
  if (!allImages || allImages.length === 0) return null;
  const preview = allImages.slice(0, previewCount);
  const hasMore = allImages.length > previewCount;

  const goToFull = () => router.push(`/gallery/${kind}/${id}` as any);

  return (
    <View style={{ marginTop: 36 }}>
      <SectionHeader title="Galeria" count={`${allImages.length} imagens`} />
      <MasonryGallery images={preview} allImages={allImages} />
      {hasMore ? (
        <Pressable onPress={goToFull} style={styles.fullButton}>
          <Text variant="caption" style={{ color: palette.text }}>
            Ver galeria completa
          </Text>
          <Feather name="arrow-right" size={14} color={palette.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
