import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';

interface FormTextInputProps<T extends FieldValues> extends Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur'
> {
  control: Control<T>;
  name: Path<T>;
  /** Rótulo exibido acima do campo (opcional — sem ele, só o placeholder). */
  label?: string;
}

/**
 * TextInput integrado ao react-hook-form (Controller) — exibe a mensagem
 * de erro do Zod abaixo do campo. Usado em todos os formulários de conta.
 */
export function FormTextInput<T extends FieldValues>({
  control,
  name,
  label,
  ...inputProps
}: FormTextInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.wrap}>
          {label ? (
            <Text variant="caption" style={styles.label}>
              {label}
            </Text>
          ) : null}
          <TextInput
            style={[styles.input, fieldState.error && styles.inputError]}
            placeholderTextColor={palette.textMuted}
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            {...inputProps}
          />
          {fieldState.error?.message ? (
            <Text variant="small" style={styles.error}>
              {fieldState.error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.gap,
  },
  label: {
    marginBottom: spacing.gap / 2,
    color: palette.textSecondary,
  },
  input: {
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    paddingHorizontal: spacing.row,
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.text,
  },
  inputError: {
    borderColor: palette.danger,
  },
  error: {
    color: palette.danger,
    marginTop: spacing.gap / 2,
  },
});
