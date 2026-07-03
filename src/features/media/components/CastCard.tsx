import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { fonts, palette, radii } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import {
  clamp,
  getInitials,
  prefetchImages,
  rememberPlaceholder,
  routes,
} from '@/src/shared/lib';

interface Props {
  id: number;
  name: string;
  role: string;
  profilePath: string | null;
  size?: number;
}

export function CastCard({ id, name, role, profilePath, size = 110 }: Props) {
  const photo = buildImageUrl(profilePath, 'w500');
  const imageHeight = Math.round(size * 1.5);

  const nameSize = clamp(Math.round(size * 0.09), 13, 17);
  const nameLine = Math.round(nameSize * 1.25);
  const roleSize = clamp(Math.round(size * 0.075), 11, 14);
  const roleLine = Math.round(roleSize * 1.3);
  const initialsSize = Math.round(size * 0.34);

  const onPress = () => {
    rememberPlaceholder('person', id, photo);
    prefetchImages([buildImageUrl(profilePath, heroBackdropSize)]);
    router.push(routes.person(id));
  };

  return (
    <Pressable onPress={onPress} style={{ width: size }}>
      <View style={[styles.frame, { width: size, height: imageHeight }]}>
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`cast-${id}`}
          />
        ) : (
          <Text
            style={{
              fontFamily: fonts.bodyBold,
              fontSize: initialsSize,
              lineHeight: initialsSize * 1.1,
              color: palette.textSecondary,
              letterSpacing: -1,
              includeFontPadding: false,
              textAlignVertical: 'center',
            }}
          >
            {getInitials(name)}
          </Text>
        )}
      </View>
      <Text
        numberOfLines={1}
        style={{
          fontFamily: fonts.bodySemi,
          fontSize: nameSize,
          lineHeight: nameLine,
          color: palette.text,
          marginTop: 10,
        }}
      >
        {name}
      </Text>
      {role ? (
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fonts.body,
            fontSize: roleSize,
            lineHeight: roleLine,
            color: palette.textSecondary,
            marginTop: 2,
          }}
        >
          {role}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
});
