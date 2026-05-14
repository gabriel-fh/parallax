import { router } from 'expo-router';
import { SeeAllButton, Section } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import { MasonryGallery } from '@/src/features/gallery/components/MasonryGallery';
import type { ImageItem, MediaKind } from '@/src/data/api/types';

interface Props {
  kind: MediaKind | 'person';
  id: number;
  allImages: ImageItem[];
  previewCount?: number;
}

export function GallerySection({ kind, id, allImages, previewCount = 6 }: Props) {
  if (!allImages || allImages.length === 0) return null;
  const preview = allImages.slice(0, previewCount);
  const hasMore = allImages.length > previewCount;
  const onSeeAll = () => router.push(routes.gallery(kind, id));

  return (
    <Section title="Galeria" count={`${allImages.length} imagens`}>
      <MasonryGallery images={preview} allImages={allImages} />
      {hasMore ? <SeeAllButton label="Ver galeria completa" onPress={onSeeAll} /> : null}
    </Section>
  );
}
