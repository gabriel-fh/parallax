import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface SubmitButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  pending?: boolean;
  /** Estilo secundário (borda) — ex.: botão do Google. */
  outline?: boolean;
  /** Ação destrutiva (ex.: excluir conta) — fundo vermelho. */
  destructive?: boolean;
  /** Ícone à esquerda do texto (ex.: G do Google). */
  icon?: ReactNode;
}

/** Botão de ação dos formulários de conta (auth e conexões). */
export function SubmitButton({
  label,
  onPress,
  disabled,
  pending,
  outline,
  destructive,
  icon,
}: SubmitButtonProps) {
  const textColor = outline ? palette.text : palette.bg;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || pending}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        outline ? styles.outline : styles.solid,
        destructive && !outline && { backgroundColor: palette.danger },
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.75 },
      ]}
    >
      {pending ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon}
          <Text variant="caption" style={{ color: textColor }}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.gap,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.row,
  },
  solid: {
    backgroundColor: palette.text,
  },
  outline: {
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
});
