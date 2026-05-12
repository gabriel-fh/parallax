import { View, ViewProps } from 'react-native';
import { palette, radii } from '@/src/theme/tokens';

interface Props extends ViewProps {
  raised?: boolean;
  bordered?: boolean;
  rounded?: keyof typeof radii;
}

export function Surface({
  raised,
  bordered,
  rounded = 'md',
  style,
  children,
  ...rest
}: Props) {
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: raised ? palette.stone : palette.slate,
          borderRadius: radii[rounded],
        },
        bordered && {
          borderWidth: 1,
          borderColor: palette.hairline,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
