import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { buildImageUrl } from '@/src/data/api/client';
import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { routes } from '@/src/shared/lib';
import type { ProviderItem } from '@/src/data/api/types';

interface Props {
  providers: ProviderItem[];
}

const MAX_LOGOS = 5;
const LOGO = 30;

/** Resumo dos streamings do usuário — logos sobrepostos + atalho para gerenciar. */
export function ServicesSummaryRow({ providers }: Props) {
  const visible = providers.slice(0, MAX_LOGOS);
  const extra = providers.length - visible.length;

  return (
    <Pressable
      onPress={() => router.push(routes.services)}
      accessibilityRole="button"
      accessibilityLabel="Gerenciar meus serviços"
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}
    >
      {visible.length > 0 ? (
        <View style={styles.logos}>
          {visible.map((p, i) => (
            <Image
              key={p.provider_id}
              source={{ uri: buildImageUrl(p.logo_path, 'w92') ?? undefined }}
              style={[styles.logo, i > 0 && { marginLeft: -10 }]}
              contentFit="cover"
              accessibilityLabel={p.provider_name}
            />
          ))}
          {extra > 0 ? (
            <View style={[styles.logo, styles.extra, { marginLeft: -10 }]}>
              <Text variant="monoSmall" style={{ color: palette.text }}>
                +{extra}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={styles.iconFrame}>
          <Feather name="tv" size={14} color={palette.textSecondary} />
        </View>
      )}

      <View style={{ flex: 1 }}>
        <Text variant="h3">Meus serviços</Text>
        <Text variant="small" style={{ marginTop: 2 }}>
          {providers.length > 0
            ? `${providers.length} ${providers.length === 1 ? 'streaming' : 'streamings'} · usados nos filtros`
            : 'Marque o que você assina para cruzar com sua lista'}
        </Text>
      </View>
      <Feather name="chevron-right" size={16} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    marginTop: spacing.section,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  logos: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: LOGO,
    height: LOGO,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: palette.card,
    backgroundColor: palette.cardRaised,
  },
  extra: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFrame: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
