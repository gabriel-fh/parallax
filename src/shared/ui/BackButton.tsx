import { router } from 'expo-router';
import { IconButton } from './IconButton';

interface Props {
  variant?: 'solid' | 'translucent';
  onPress?: () => void;
}

export function BackButton({ variant = 'translucent', onPress }: Props) {
  return (
    <IconButton
      icon="arrow-left"
      variant={variant}
      onPress={onPress ?? (() => router.back())}
      accessibilityLabel="Voltar"
    />
  );
}
