import type { TrendingItem } from '@/src/data/api/types';

export type PersonCreditItem = TrendingItem & {
  character?: string;
  job?: string;
  credit_id?: string;
};
