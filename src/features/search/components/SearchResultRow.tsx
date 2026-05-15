import { memo } from 'react';
import type { TrendingItem } from '@/src/data/api/types';
import { SearchPersonRow } from './SearchPersonRow';
import { SearchMediaRow } from './SearchMediaRow';

interface Props {
  item: TrendingItem;
}

function SearchResultRowImpl({ item }: Props) {
  if (item.media_type === 'person') return <SearchPersonRow item={item} />;
  return <SearchMediaRow item={item} />;
}

export const SearchResultRow = memo(SearchResultRowImpl);
