import { StyleSheet, View } from 'react-native';
import { Text } from '@/src/shared/ui';
import { ReviewCard } from './ReviewCard';
import type { Review } from '@/src/data/api/types';

interface Props {
  reviews?: Review[];
  max?: number;
  title?: string;
}

export function ReviewsBlock({ reviews, max = 3, title = 'Críticas' }: Props) {
  if (!reviews || reviews.length === 0) return null;
  return (
    <View style={styles.wrapper}>
      <Text variant="h2" style={{ marginBottom: 16 }}>
        {title}
      </Text>
      <View style={{ gap: 12 }}>
        {reviews.slice(0, max).map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: 36, paddingHorizontal: 20 },
});
