import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  text?: string | null;
}

export function InlineOverview({ text }: Props) {
  if (!text) return null;
  return (
    <Animated.View entering={FadeInDown.delay(180).duration(420)} style={styles.row}>
      <View style={styles.indicator} />
      <Text
        style={{
          fontFamily: fonts.body,
          fontSize: 15,
          lineHeight: 24,
          color: palette.textSecondary,
          flex: 1,
        }}
      >
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, paddingHorizontal: 20, marginTop: 28 },
  indicator: { width: 2, backgroundColor: palette.text, marginTop: 6, marginBottom: 6 },
});
