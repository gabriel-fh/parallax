import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { palette } from '@/src/shared/theme';

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

interface Props {
  imageUrl: string | null;
  /**
   * Ordered list of already-cached low-res URLs to show as placeholder while
   * `imageUrl` downloads. expo-image renders the first one available.
   */
  placeholderUrls?: string[];
  /** Icon shown when `imageUrl` is null (no image available at all). */
  fallbackIcon?: FeatherIconName;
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
  placeholderUrls,
  fallbackIcon,
  style,
  gradient = DEFAULT_GRADIENT,
  locations = DEFAULT_LOCATIONS,
}: Props) {
  const placeholder = placeholderUrls && placeholderUrls.length > 0 ? placeholderUrls : undefined;
  return (
    <Animated.View entering={FadeIn.duration(500)} style={[StyleSheet.absoluteFill, style]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          placeholder={placeholder}
          placeholderContentFit="cover"
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={150}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.fallback]}>
          {fallbackIcon ? <Feather name={fallbackIcon} size={64} color={palette.textMuted} /> : null}
        </View>
      )}
      <LinearGradient colors={gradient} locations={locations} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
