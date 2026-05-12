import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
  ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/src/components/primitives/Text';
import { palette } from '@/src/theme/tokens';
import { buildImageUrl } from '@/src/services/api/client';
import type { ImageItem } from '@/src/services/api/types';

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
    if (visible) {
      setActiveIndex(initialIndex);
    }
  }, [visible, initialIndex]);

  const goTo = (i: number) => {
    if (i < 0 || i >= images.length) return;
    setActiveIndex(i);
    listRef.current?.scrollToIndex({ index: i, animated: true });
  };

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index ?? 0);
    }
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
        {/* Backdrop - tap to close */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        {/* Carousel - pressable around image swallows taps */}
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
              <Pressable onPress={() => {}} style={styles.imageHolder}>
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

        {/* Close button */}
        <View style={[styles.closeBtnWrap, { top: insets.top + 12 }]}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={10}>
            <Feather name="x" size={20} color={palette.text} />
          </Pressable>
        </View>

        {/* Counter */}
        <View style={[styles.counterWrap, { bottom: insets.bottom + 36 }]}>
          <Text variant="mono" style={{ color: palette.text }}>
            {String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </Text>
        </View>

        {/* Arrows */}
        {activeIndex > 0 ? (
          <Pressable
            onPress={() => goTo(activeIndex - 1)}
            style={[styles.arrow, styles.arrowLeft]}
            hitSlop={10}
          >
            <Feather name="chevron-left" size={22} color={palette.text} />
          </Pressable>
        ) : null}
        {activeIndex < images.length - 1 ? (
          <Pressable
            onPress={() => goTo(activeIndex + 1)}
            style={[styles.arrow, styles.arrowRight]}
            hitSlop={10}
          >
            <Feather name="chevron-right" size={22} color={palette.text} />
          </Pressable>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 11, 0.97)',
  },
  page: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageHolder: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  closeBtnWrap: {
    position: 'absolute',
    right: 16,
  },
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
  counterWrap: {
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
  arrowLeft: { left: 12 },
  arrowRight: { right: 12 },
});
