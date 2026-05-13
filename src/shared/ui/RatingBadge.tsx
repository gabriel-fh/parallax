import { View, StyleSheet, type StyleProp, type ViewStyle, type TextStyle } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { palette } from '@/src/shared/theme';
import { formatRating } from '@/src/shared/lib';
import { Text } from './Text';

interface Props {
  rating?: number | null;
  iconSize?: number;
  textStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
}

export function RatingBadge({ rating, iconSize = 12, textStyle, style }: Props) {
  if (!rating || rating <= 0) return null;
  return (
    <View style={[styles.row, style]}>
      <AntDesign name="star" size={iconSize} color={palette.star} />
      <Text variant="mono" style={[{ color: palette.star, fontSize: 12 }, textStyle]}>
        {formatRating(rating)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
