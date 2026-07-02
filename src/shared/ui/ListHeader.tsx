import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/src/shared/theme';
import { BackButton } from './BackButton';
import { STICKY_HEADER_CONTENT_H } from './StickyHeader';
import { Text } from './Text';

interface Props {
  /** Small label above the title (e.g. "Filmes", "Galeria", "Elenco"). */
  eyebrow: string;
  /** Main title — typically the entity name. */
  title: string;
  /** Optional secondary line (e.g. "120 títulos"). */
  subtitle?: string;
  /**
   * Quando a tela usa um StickyHeader (que já traz o botão de voltar),
   * esconde o back daqui e desce o conteúdo para baixo da barra fixa.
   */
  showBack?: boolean;
}

/**
 * Generic page header for list/detail screens: back button + eyebrow + title.
 * Used by media, cast, gallery and any future "see all" page.
 */
export function ListHeader({ eyebrow, title, subtitle, showBack = true }: Props) {
  const insets = useSafeAreaInsets();
  const paddingTop = showBack ? insets.top + 8 : insets.top + STICKY_HEADER_CONTENT_H + 4;
  return (
    <View style={[styles.header, { paddingTop }]}>
      {showBack ? <BackButton variant="solid" /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="small">{eyebrow}</Text>
        <Text variant="h3" numberOfLines={1} style={{ marginTop: 2 }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="mono" style={styles.subtitle}>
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
  subtitle: {
    fontSize: 11,
    color: palette.textMuted,
    marginTop: 4,
  },
});
