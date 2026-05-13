import { View } from 'react-native';
import { EmptyState, ErrorState, Text } from '@/src/shared/ui';
import { LoaderRail } from '@/src/features/media';
import { SearchResultRow } from './SearchResultRow';
import type { TrendingItem } from '@/src/data/api/types';

interface Props {
  loading: boolean;
  error: boolean;
  data: TrendingItem[];
}

export function SearchResults({ loading, error, data }: Props) {
  if (error) return <ErrorState />;
  if (loading) {
    return (
      <View style={{ marginTop: 28 }}>
        <LoaderRail count={6} width={110} />
      </View>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon="search"
        title="Nenhum resultado"
        description="Tente outra busca ou explore por gênero."
      />
    );
  }

  return (
    <View style={{ marginTop: 22, paddingHorizontal: 20 }}>
      <Text variant="small" style={{ marginBottom: 12 }}>
        {data.length} resultado{data.length === 1 ? '' : 's'}
      </Text>
      <View style={{ gap: 8 }}>
        {data.map((item) => (
          <SearchResultRow key={`${item.media_type}-${item.id}`} item={item} />
        ))}
      </View>
    </View>
  );
}
