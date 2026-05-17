import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fonts, palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface Props {
  name: string;
  knownForDepartment?: string;
}

export function PersonHero({ name, knownForDepartment }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80).duration(500)} style={styles.identity}>
      {knownForDepartment ? (
        <View style={styles.departmentRow}>
          <View style={styles.departmentMark} />
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 11,
              letterSpacing: 2.2,
              color: palette.textSecondary,
            }}
          >
            {knownForDepartment.toUpperCase()}
          </Text>
        </View>
      ) : null}
      <Text
        numberOfLines={2}
        style={{
          fontFamily: fonts.display,
          fontSize: 44,
          lineHeight: 46,
          letterSpacing: -1.6,
          color: palette.text,
          marginTop: 10,
        }}
      >
        {name}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  identity: { position: 'absolute', bottom: 28, left: 20, right: 20 },
  departmentRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  departmentMark: { width: 22, height: 1, backgroundColor: palette.textSecondary },
});
