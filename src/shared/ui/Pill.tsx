import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palette } from '@/src/shared/theme';
import { Text } from './Text';

interface Props {
  label: string;
  count?: number | string;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Pill({ label, count, active, onPress, style }: Props) {
  const Component: React.ElementType = onPress ? Pressable : View;
  return (
    <Component
      onPress={onPress}
      style={[
        styles.pill,
        {
          borderColor: active ? palette.text : palette.border,
          backgroundColor: active ? palette.text : 'transparent',
        },
        style,
      ]}
    >
      <Text
        variant="caption"
        style={{ color: active ? palette.bg : palette.textSecondary, fontSize: 12 }}
      >
        {label}
      </Text>
      {count !== undefined ? (
        <Text
          variant="monoSmall"
          style={{
            color: active ? palette.bg : palette.textMuted,
            marginLeft: 6,
            fontSize: 10,
          }}
        >
          {count}
        </Text>
      ) : null}
    </Component>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
});
