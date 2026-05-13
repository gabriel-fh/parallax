import { View } from 'react-native';
import { palette } from '@/src/shared/theme';

interface Props {
  size?: number;
  color?: string;
}

export function MetaDot({ size = 3, color = palette.textMuted }: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  );
}
