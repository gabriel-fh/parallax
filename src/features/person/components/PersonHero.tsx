import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@/src/shared/theme';
import { BackButton, Text } from '@/src/shared/ui';
import { buildImageUrl } from '@/src/data/api/client';
import { getPlaceholder } from '@/src/shared/lib';

interface Props {
  id: number;
  name: string;
  knownForDepartment?: string;
  profilePath: string | null;
}

export function PersonHero({ id, name, knownForDepartment, profilePath }: Props) {
  const insets = useSafeAreaInsets();
  // Hero uses w780 — different size from the card's w500, so the cached card
  // URL becomes a proper low-res placeholder that cross-fades smoothly into
  // the hi-res, just like season/episode heroes.
  const photo = buildImageUrl(profilePath, 'w780');
  const cachedFromCard = getPlaceholder('person', id);
  return (
    <View style={styles.wrap}>
      {photo ? (
        <Image
          source={{ uri: photo }}
          placeholder={cachedFromCard.length > 0 ? cachedFromCard : undefined}
          placeholderContentFit="cover"
          style={styles.portrait}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={`person-hero-${id}`}
          transition={120}
        />
      ) : (
        <View style={[styles.portrait, styles.portraitFallback]}>
          <Feather name="user" size={72} color={palette.textMuted} />
        </View>
      )}
      <LinearGradient
        colors={['rgba(10,10,11,0.5)', 'rgba(10,10,11,0)', 'rgba(10,10,11,0.92)', palette.bg]}
        locations={[0, 0.4, 0.88, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <BackButton variant="translucent" />
      </View>
      <View style={styles.identity}>
        {knownForDepartment ? <Text variant="small">{knownForDepartment}</Text> : null}
        <Text variant="displayHuge" style={{ marginTop: 6 }}>
          {name}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 0.82, position: 'relative' },
  portrait: { width: '100%', height: '100%' },
  portraitFallback: { backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 20 },
  identity: { position: 'absolute', bottom: 28, left: 20, right: 20 },
});
