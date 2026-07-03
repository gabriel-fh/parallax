import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { buildImageUrl, heroBackdropSize } from '@/src/data/api/client';
import { prefetchImages, rememberPlaceholder, routes } from '@/src/shared/lib';
import type { TrendingItem } from '@/src/data/api/types';

interface Props {
  item: TrendingItem;
}

export function SearchPersonRow({ item }: Props) {
  const photo = buildImageUrl(item.profile_path, 'w185');

  const onPress = () => {
    rememberPlaceholder('person', item.id, photo);
    prefetchImages([buildImageUrl(item.profile_path, heroBackdropSize)]);
    router.push(routes.person(item.id));
  };

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.thumbCircle}>
        {item.profile_path ? (
          <Image
            source={{ uri: photo ?? undefined }}
            style={styles.fill}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`search-person-${item.id}`}
          />
        ) : (
          <Feather name="user" size={18} color={palette.textMuted} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="small">Pessoa</Text>
        <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
          {item.name}
        </Text>
        <Text variant="small" style={{ marginTop: 2 }}>
          {item.known_for_department}
        </Text>
      </View>
      <Feather name="arrow-up-right" size={16} color={palette.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: palette.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  thumbCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: { width: '100%', height: '100%' },
});
