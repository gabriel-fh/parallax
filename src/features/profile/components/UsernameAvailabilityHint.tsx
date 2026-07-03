import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { palette, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { UsernameStatus } from '../lib/useAuthViewModel';

interface UsernameAvailabilityHintProps {
  status: UsernameStatus;
}

/** Feedback em tempo real da checagem de username (debounced no VM). */
export function UsernameAvailabilityHint({ status }: UsernameAvailabilityHintProps) {
  if (status === 'idle' || status === 'invalid') return null;

  return (
    <View style={styles.row}>
      {status === 'checking' ? (
        <>
          <ActivityIndicator size="small" color={palette.textMuted} />
          <Text variant="small" style={{ color: palette.textMuted }}>
            Verificando disponibilidade…
          </Text>
        </>
      ) : status === 'available' ? (
        <>
          <Feather name="check-circle" size={14} color={palette.star} />
          <Text variant="small" style={{ color: palette.textSecondary }}>
            Disponível!
          </Text>
        </>
      ) : (
        <>
          <Feather name="x-circle" size={14} color={palette.danger} />
          <Text variant="small" style={{ color: palette.danger }}>
            Este username já está em uso.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap,
    marginTop: spacing.gap,
  },
});
