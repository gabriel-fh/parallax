import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { BackButton, Text } from '@/src/shared/ui';

interface Props {
  /** Small label above the title (kind: "Filmes" or "Séries"). */
  eyebrow: string;
  /** Main title — usually the entity name. */
  title: string;
  /** Optional secondary line (e.g. "120 títulos"). */
  subtitle?: string;
}

export function MediaListHeader({ eyebrow, title, subtitle }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <BackButton variant="solid" />
      <View style={{ flex: 1 }}>
        <Text variant="small">{eyebrow}</Text>
        <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="mono" style={{ fontSize: 11, color: palette.textMuted, marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
});
