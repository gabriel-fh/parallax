import { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { palette } from '@/src/shared/theme';
import {
  BAR_HEIGHT,
  calculateTabPosition,
  CURVE_SPRING,
  processGradient,
} from '../lib/curvedTabBar';
import type { CurvedBottomTabsProps } from '../lib/types';
import { BackgroundCurve } from './BackgroundCurve';
import { CurvedTabItem } from './CurvedTabItem';

const DEFAULT_GRADIENT: readonly string[] = [palette.surface, palette.card];

/** Barra de abas curvada: fundo com recorte animado + botão flutuante na aba ativa. */
export function CurvedBottomTabs({
  tabs,
  currentIndex,
  onPress,
  gradient = DEFAULT_GRADIENT,
  hideWhenKeyboardShown = false,
}: CurvedBottomTabsProps) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const curvePosition = useSharedValue(calculateTabPosition(currentIndex, tabs.length));
  const colors = processGradient(gradient);

  useEffect(() => {
    curvePosition.value = withSpring(calculateTabPosition(currentIndex, tabs.length), CURVE_SPRING);
  }, [curvePosition, currentIndex, tabs.length]);

  useEffect(() => {
    if (!hideWhenKeyboardShown) return;
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [hideWhenKeyboardShown]);

  if (hideWhenKeyboardShown && keyboardVisible) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.backgroundContainer}>
        <BackgroundCurve position={curvePosition} gradient={colors} height={BAR_HEIGHT} />
      </View>
      {tabs.map((tab, index) => (
        <CurvedTabItem
          key={tab.id}
          tab={tab}
          isActive={currentIndex === index}
          gradient={colors}
          onPress={() => onPress(index, tab)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: BAR_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  backgroundContainer: {
    position: 'absolute',
    bottom: 0,
    zIndex: 20,
    width: '100%',
  },
});
