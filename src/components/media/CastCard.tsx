import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text } from '@/src/components/primitives/Text';
import { palette, radii } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';

interface Props {
  id: number;
  name: string;
  role: string;
  profilePath: string | null;
  size?: number;
  style?: any;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export function CastCard({ id, name, role, profilePath, size = 110, style }: Props) {
  const goTo = () => router.push(`/person/${id}` as any);
  const photo = buildImageUrl(profilePath, 'w500');
  const initials = getInitials(name);

  const imageHeight = Math.round(size * 1.5);

  // Text scales with card width — anchored at size=110 → 13/11, size=180 → 16/13
  const nameSize = clamp(Math.round(size * 0.09), 13, 17);
  const nameLineHeight = Math.round(nameSize * 1.25);
  const roleSize = clamp(Math.round(size * 0.075), 11, 14);
  const roleLineHeight = Math.round(roleSize * 1.3);
  const initialsSize = Math.round(size * 0.34);

  return (
    <Pressable onPress={goTo} style={[styles.wrapper, { width: size }, style]}>
      <View
        style={[
          styles.frame,
          { width: size, height: imageHeight, backgroundColor: palette.card },
        ]}
      >
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={styles.image}
            contentFit="cover"
            transition={0}
            cachePolicy="memory-disk"
            recyclingKey={`cast-${id}`}
          />
        ) : (
          <View style={styles.initialsWrap}>
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_700Bold',
                fontSize: initialsSize,
                lineHeight: initialsSize * 1.1,
                color: palette.textSecondary,
                letterSpacing: -1,
                includeFontPadding: false,
                textAlignVertical: 'center',
              }}
            >
              {initials}
            </Text>
          </View>
        )}
      </View>
      <Text
        style={{
          fontFamily: 'SpaceGrotesk_600SemiBold',
          fontSize: nameSize,
          lineHeight: nameLineHeight,
          color: palette.text,
          marginTop: 10,
        }}
        numberOfLines={1}
      >
        {name}
      </Text>
      {role ? (
        <Text
          style={{
            fontFamily: 'SpaceGrotesk_400Regular',
            fontSize: roleSize,
            lineHeight: roleLineHeight,
            color: palette.textSecondary,
            marginTop: 2,
          }}
          numberOfLines={2}
        >
          {role}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  frame: {
    borderRadius: radii.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  initialsWrap: { alignItems: 'center', justifyContent: 'center' },
});
