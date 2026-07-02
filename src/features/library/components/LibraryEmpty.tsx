import Animated, { FadeInDown } from 'react-native-reanimated';
import { EmptyState } from '@/src/shared/ui';
import type { Feather } from '@expo/vector-icons';
import type { LibrarySegment } from '../lib/useLibraryViewModel';

interface Props {
  segment: LibrarySegment;
}

const CONTENT: Record<
  LibrarySegment,
  { icon: keyof typeof Feather.glyphMap; title: string; description: string }
> = {
  watchlist: {
    icon: 'bookmark',
    title: 'Nada em "quero ver"',
    description: 'Toque em "Quero ver" na ficha de qualquer título para montar sua lista.',
  },
  watched: {
    icon: 'check-circle',
    title: 'Nenhum título assistido',
    description: 'Marque títulos como assistidos para acompanhar suas horas e dar notas.',
  },
  favorites: {
    icon: 'heart',
    title: 'Sem favoritos ainda',
    description: 'Toque em "Favorito" na ficha dos títulos que você mais ama.',
  },
  history: {
    icon: 'clock',
    title: 'Histórico vazio',
    description: 'Os títulos que você abrir aparecem aqui automaticamente.',
  },
};

export function LibraryEmpty({ segment }: Props) {
  const { icon, title, description } = CONTENT[segment];
  return (
    <Animated.View entering={FadeInDown.delay(80)}>
      <EmptyState icon={icon} framed title={title} description={description} />
    </Animated.View>
  );
}
