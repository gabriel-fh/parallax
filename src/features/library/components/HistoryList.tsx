import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { spacing } from '@/src/shared/theme';
import type { MediaKind } from '@/src/data/api/types';
import type { LibraryListItem } from '../lib/useLibraryViewModel';
import { HistoryRow } from './HistoryRow';

interface Props {
  items: LibraryListItem[];
  onRemove: (id: number, kind: MediaKind) => void;
}

/** Histórico de visualização em linhas compactas com tempo relativo. */
export function HistoryList({ items, onRemove }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(80)} style={styles.list}>
      {items.map((item) => (
        <HistoryRow
          key={`${item.kind}-${item.id}`}
          item={item}
          onRemove={() => onRemove(item.id, item.kind)}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: spacing.gap },
});
