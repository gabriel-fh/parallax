import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import { getInitials, routes } from '@/src/shared/lib';
import type { AppUser } from '@/src/data/services';

interface Props {
  user: AppUser | null;
  onSignOut: () => void;
}

/** Cartão de conta: convite para entrar ou dados do usuário logado. */
export function AccountCard({ user, onSignOut }: Props) {
  if (!user) {
    return (
      <Pressable
        onPress={() => router.push(routes.auth)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.avatar}>
          <Feather name="user" size={20} color={palette.textSecondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="h3">Entrar ou criar conta</Text>
          <Text variant="small" style={{ marginTop: 2 }}>
            Sincronize listas e notas entre aparelhos
          </Text>
        </View>
        <Feather name="arrow-right" size={16} color={palette.textSecondary} />
      </Pressable>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{getInitials(user.name)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="h3" numberOfLines={1}>
          {user.name}
        </Text>
        <Text variant="small" numberOfLines={1} style={{ marginTop: 2 }}>
          {user.email}
        </Text>
      </View>
      <Pressable onPress={onSignOut} hitSlop={8} accessibilityRole="button">
        <Text variant="caption" style={{ color: palette.textMuted }}>
          Sair
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.row,
    marginHorizontal: spacing.screen,
    padding: spacing.row,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: palette.cardRaised,
    borderWidth: 1,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.text,
  },
});
