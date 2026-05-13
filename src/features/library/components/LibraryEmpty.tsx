import Animated, { FadeInDown } from 'react-native-reanimated';
import { EmptyState } from '@/src/shared/ui';

export function LibraryEmpty() {
  return (
    <Animated.View entering={FadeInDown.delay(80)}>
      <EmptyState
        icon="bookmark"
        framed
        title="Sua coleção está vazia"
        description="Toque no ícone de marcador na ficha de qualquer título para começar."
      />
    </Animated.View>
  );
}
