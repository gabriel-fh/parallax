import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { palette } from '@/src/shared/theme';

type FeatherName = keyof typeof Feather.glyphMap;

interface Props {
  icon: FeatherName;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  color?: string;
  variant?: 'solid' | 'translucent' | 'inverted';
  active?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function IconButton({
  icon,
  onPress,
  size = 40,
  iconSize = 18,
  color,
  variant = 'solid',
  active,
  style,
  accessibilityLabel,
}: Props) {
  const bg =
    variant === 'translucent'
      ? palette.scrimSolid
      : variant === 'inverted'
        ? palette.text
        : palette.card;
  const iconColor = color ?? (active || variant === 'inverted' ? palette.bg : palette.text);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={10}
      style={[
        styles.btn,
        {
          width: size,
          height: size,
          backgroundColor: active ? palette.text : bg,
          borderColor: active ? palette.text : palette.border,
        },
        style,
      ]}
    >
      <Feather name={icon} size={iconSize} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
