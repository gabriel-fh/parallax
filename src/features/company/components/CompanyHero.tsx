import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { buildImageUrl } from '@/src/data/api/client';
import { HeroTopBar } from '@/src/features/media';
import { fonts, palette, radii } from '@/src/shared/theme';
import { MetaDot, Text } from '@/src/shared/ui';
import type { CompanyDetail } from '@/src/data/api/types';

interface Props {
  data: CompanyDetail;
}

const LOGO_SIZE = 132;

export function CompanyHero({ data }: Props) {
  const logo = buildImageUrl(data.logo_path, 'w300');
  const metaParts = [data.headquarters, data.origin_country].filter(Boolean);

  return (
    <View style={styles.wrap}>
      <HeroTopBar />

      <Animated.View entering={FadeInDown.delay(60).duration(420)} style={styles.logoFrame}>
        {logo ? (
          <Image source={{ uri: logo }} style={styles.logo} contentFit="contain" transition={250} />
        ) : (
          <Feather name="film" size={36} color={palette.textMuted} />
        )}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(420)} style={styles.body}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowMark} />
          <Text
            style={{
              fontFamily: fonts.monoMedium,
              fontSize: 10,
              letterSpacing: 1.8,
              color: palette.textSecondary,
            }}
          >
            PRODUTORA
          </Text>
        </View>

        <Text
          numberOfLines={3}
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: 28,
            lineHeight: 32,
            letterSpacing: -0.8,
            color: palette.text,
            marginTop: 8,
          }}
        >
          {data.name}
        </Text>

        {metaParts.length > 0 ? (
          <View style={styles.meta}>
            {metaParts.map((part, i) => (
              <View key={part} style={styles.metaItem}>
                {i > 0 ? <MetaDot /> : null}
                <Text variant="mono" style={{ fontSize: 12, color: palette.textSecondary }}>
                  {part}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.parent_company ? (
          <Text variant="small" style={{ marginTop: 8 }}>
            Subsidiária de {data.parent_company.name}
          </Text>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  logoFrame: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: radii.lg,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    marginTop: 32,
    alignSelf: 'flex-start',
  },
  logo: { width: '100%', height: '100%' },
  body: { marginTop: 22 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrowMark: { width: 16, height: 1, backgroundColor: palette.textSecondary },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
