import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { fonts, palette } from '@/src/shared/theme';
import { buildImageUrl } from '@/src/data/api/client';
import { Text } from './Text';

type FeatherIcon = keyof typeof Feather.glyphMap;

interface Props {
  name: string;
  logoPath?: string | null;
  fallbackIcon?: FeatherIcon;
  imageSize?: 'w92' | 'w154' | 'w185' | 'w300';
  fit?: 'cover' | 'contain';
}

export function LogoChip({
  name,
  logoPath,
  fallbackIcon = 'film',
  imageSize = 'w300',
  fit = 'contain',
}: Props) {
  return (
    <View style={styles.chip}>
      <View style={styles.frame}>
        {logoPath ? (
          <Image
            source={{ uri: buildImageUrl(logoPath, imageSize) ?? undefined }}
            style={styles.image}
            contentFit={fit}
          />
        ) : (
          <Feather name={fallbackIcon} size={14} color={palette.textSecondary} />
        )}
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    maxWidth: 220,
  },
  frame: {
    width: 32,
    height: 32,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: palette.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 14,
    color: palette.text,
    flexShrink: 1,
  },
});
