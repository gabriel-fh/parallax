import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { padTwo } from '@/src/shared/lib';
import type { ImageItem } from '@/src/data/api/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  images: ImageItem[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
}

export function ImageViewer({ images, initialIndex, visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) setActiveIndex(initialIndex);
  }, [visible, initialIndex]);

  const goTo = (i: number) => {
    if (i < 0 || i >= images.length) return;
    setActiveIndex(i);
    listRef.current?.scrollToIndex({ index: i, animated: true });
  };

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index ?? 0);
  }).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <FlatList
          ref={listRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          keyExtractor={(_, i) => `viewer-${i}`}
          renderItem={({ item }) => (
            <View style={styles.page}>
              <Pressable onPress={() => {}} style={styles.holder}>
                <Image
                  source={{ uri: buildImageUrl(item.file_path, 'original') ?? undefined }}
                  style={styles.image}
                  contentFit="contain"
                  transition={220}
                />
              </Pressable>
            </View>
          )}
        />

        <View style={[styles.closeWrap, { top: insets.top + 12 }]}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={10}>
            <Feather name="x" size={20} color={palette.text} />
          </Pressable>
        </View>

        <View style={[styles.counter, { bottom: insets.bottom + 36 }]}>
          <Text variant="mono" style={{ color: palette.text }}>
            {padTwo(activeIndex + 1)} / {padTwo(images.length)}
          </Text>
        </View>

        {activeIndex > 0 ? (
          <Pressable onPress={() => goTo(activeIndex - 1)} style={[styles.arrow, styles.left]} hitSlop={10}>
            <Feather name="chevron-left" size={22} color={palette.text} />
          </Pressable>
        ) : null}
        {activeIndex < images.length - 1 ? (
          <Pressable onPress={() => goTo(activeIndex + 1)} style={[styles.arrow, styles.right]} hitSlop={10}>
            <Feather name="chevron-right" size={22} color={palette.text} />
          </Pressable>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'rgba(10, 10, 11, 0.97)' },
  page: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  holder: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  closeWrap: { position: 'absolute', right: 16 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: 'rgba(19,19,22,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  counter: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(19,19,22,0.8)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(19,19,22,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  left: { left: 12 },
  right: { right: 12 },
});
