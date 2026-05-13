import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import { palette } from '@/src/shared/theme';

interface Props {
  imageUrl: string | null;
  style?: StyleProp<ViewStyle>;
  /** Override gradient stops. Defaults give a strong bottom fade into bg. */
  gradient?: [string, string, string, string];
  locations?: [number, number, number, number];
}

const DEFAULT_GRADIENT: [string, string, string, string] = [
  'rgba(10,10,11,0.45)',
  'rgba(10,10,11,0.15)',
  'rgba(10,10,11,0.78)',
  palette.bg,
];
const DEFAULT_LOCATIONS: [number, number, number, number] = [0, 0.32, 0.82, 1];

export function HeroBackdrop({
  imageUrl,
  style,
  gradient = DEFAULT_GRADIENT,
  locations = DEFAULT_LOCATIONS,
}: Props) {
  return (
    <Animated.View entering={FadeIn.duration(500)} style={[StyleSheet.absoluteFill, style]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={350}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.card }]} />
      )}
      <LinearGradient colors={gradient} locations={locations} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}
