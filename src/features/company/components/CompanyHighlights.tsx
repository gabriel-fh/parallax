import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from 'expo-router';

import { buildImageUrl } from '@/src/data/api/client';
import { formatRating, formatYear, routes } from '@/src/shared/lib';
import { fonts, palette, radii } from '@/src/shared/theme';
import { MetaDot, Section, Text } from '@/src/shared/ui';
import type { MediaKind, MovieSummary, TvSummary } from '@/src/data/api/types';

interface Highlight {
  label: string;
  kind: MediaKind;
  item: MovieSummary | TvSummary;
}

interface Props {
  highlights: Highlight[];
}

const POSTER_W = 72;
const POSTER_H = Math.round(POSTER_W * 1.5);

export function CompanyHighlights({ highlights }: Props) {
  const visible = highlights.filter((h) => h.item);
  if (visible.length === 0) return null;
  return (
    <Section title="Destaques">
      <View style={styles.list}>
        {visible.map((h, i) => (
          <HighlightRow
            key={`${h.label}-${h.item.id}`}
            highlight={h}
            isLast={i === visible.length - 1}
          />
        ))}
      </View>
    </Section>
  );
}

function HighlightRow({ highlight, isLast }: { highlight: Highlight; isLast: boolean }) {
  const { label, kind, item } = highlight;
  const title = kind === 'movie' ? (item as MovieSummary).title : (item as TvSummary).name;
  const date =
    kind === 'movie' ? (item as MovieSummary).release_date : (item as TvSummary).first_air_date;
  const poster = buildImageUrl(item.poster_path, 'w300');

  return (
    <Pressable
      onPress={() => router.push(kind === 'movie' ? routes.movie(item.id) : routes.tv(item.id))}
      style={({ pressed }) => [styles.row, !isLast && styles.divider, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.posterFrame}>
        {poster ? (
          <Image
            source={{ uri: poster }}
            style={styles.poster}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`company-highlight-${item.id}`}
          />
        ) : (
          <View style={[styles.poster, { backgroundColor: palette.cardRaised }]} />
        )}
      </View>

      <View style={styles.body}>
        <Text variant="small" style={{ color: palette.textSecondary }}>
          {label}
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: 15,
            lineHeight: 19,
            color: palette.text,
            marginTop: 4,
          }}
        >
          {title}
        </Text>
        <View style={styles.meta}>
          {date ? (
            <Text variant="mono" style={{ fontSize: 11, color: palette.textSecondary }}>
              {formatYear(date)}
            </Text>
          ) : null}
          {item.vote_average && item.vote_average > 0 ? (
            <>
              {date ? <MetaDot /> : null}
              <AntDesign name="star" size={11} color={palette.star} />
              <Text variant="mono" style={{ fontSize: 11, color: palette.star }}>
                {formatRating(item.vote_average)}
              </Text>
            </>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20 },
  row: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  divider: { borderBottomWidth: 1, borderBottomColor: palette.border },
  posterFrame: {
    width: POSTER_W,
    height: POSTER_H,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: palette.card,
  },
  poster: { width: '100%', height: '100%' },
  body: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
});
