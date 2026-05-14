import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { buildImageUrl } from '@/src/data/api/client';
import { palette, radii } from '@/src/shared/theme';
import { HorizontalScroll, Section } from '@/src/shared/ui';
import type { CompanyLogo } from '@/src/data/api/types';

interface Props {
  logos: CompanyLogo[];
}

const FRAME_HEIGHT = 64;

export function CompanyLogosRail({ logos }: Props) {
  if (!logos || logos.length <= 1) return null;
  return (
    <Section title="Marcas" count={String(logos.length)}>
      <HorizontalScroll gap={10}>
        {logos.map((logo) => {
          const width = Math.max(FRAME_HEIGHT, Math.round(FRAME_HEIGHT * (logo.aspect_ratio || 1)));
          return (
            <View
              key={logo.file_path}
              style={[styles.frame, { width, height: FRAME_HEIGHT }]}
            >
              <Image
                source={{ uri: buildImageUrl(logo.file_path, 'w300') ?? undefined }}
                style={styles.image}
                contentFit="contain"
                cachePolicy="memory-disk"
                recyclingKey={logo.file_path}
              />
            </View>
          );
        })}
      </HorizontalScroll>
    </Section>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: palette.text,
    borderRadius: radii.sm,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
});
