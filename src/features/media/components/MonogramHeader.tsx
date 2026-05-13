import { StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fonts, palette } from '@/src/shared/theme';
import { MetaDot, RatingBadge, Text } from '@/src/shared/ui';

interface Meta {
  date?: string | null;
  runtime?: string | null;
  rating?: number | null;
  episodes?: string | null;
}

interface Props {
  monogram: string;
  title: string;
  meta: Meta;
  monogramSize?: number;
  monogramStyle?: StyleProp<TextStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

export function MonogramHeader({
  monogram,
  title,
  meta,
  monogramSize = 112,
  monogramStyle,
  titleStyle,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Animated.View entering={FadeInDown.delay(80).duration(500)}>
        <Text
          style={[
            {
              fontFamily: fonts.monoMedium,
              fontSize: monogramSize,
              lineHeight: monogramSize * 0.98,
              letterSpacing: -monogramSize * 0.035,
              color: palette.text,
              includeFontPadding: false,
            },
            monogramStyle,
          ]}
        >
          {monogram}
        </Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(140).duration(500)}>
        <Text
          numberOfLines={3}
          style={[
            {
              fontFamily: fonts.bodyBold,
              fontSize: 26,
              lineHeight: 30,
              letterSpacing: -0.6,
              color: palette.text,
              marginTop: 6,
            },
            titleStyle,
          ]}
        >
          {title}
        </Text>
        <View style={styles.meta}>
          {meta.date ? (
            <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
              {meta.date}
            </Text>
          ) : null}
          {meta.episodes ? (
            <>
              {meta.date ? <MetaDot /> : null}
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {meta.episodes}
              </Text>
            </>
          ) : null}
          {meta.runtime ? (
            <>
              <MetaDot />
              <Text variant="mono" style={{ color: palette.text, fontSize: 12 }}>
                {meta.runtime}
              </Text>
            </>
          ) : null}
          {meta.rating && meta.rating > 0 ? (
            <>
              <MetaDot />
              <RatingBadge rating={meta.rating} />
            </>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', bottom: 28, left: 20, right: 20 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
});
