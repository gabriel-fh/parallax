import { StyleSheet, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { palette } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { Review } from '@/src/data/api/types';

interface Props {
  review: Review;
}

export function ReviewCard({ review }: Props) {
  const rating = review.author_details.rating;
  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text variant="caption" style={{ color: palette.bg, fontSize: 11 }}>
            {review.author.slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text variant="title" style={{ fontSize: 14 }}>
            {review.author}
          </Text>
          {rating ? (
            <View style={styles.rating}>
              <AntDesign name="star" size={11} color={palette.star} />
              <Text variant="mono" style={{ color: palette.star, fontSize: 11 }}>
                {rating.toFixed(1)} / 10
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <Text variant="bodyMuted" numberOfLines={5} style={{ marginTop: 10 }}>
        {review.content}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    borderRadius: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
