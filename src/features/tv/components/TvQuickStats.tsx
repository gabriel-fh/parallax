import { StatBar } from '@/src/shared/ui';
import type { TvDetail } from '@/src/data/api/types';

interface Props {
  tv: TvDetail;
  runtime?: string;
}

export function TvQuickStats({ tv, runtime }: Props) {
  const items = [
    { label: 'Temporadas', value: String(tv.number_of_seasons) },
    { label: 'Episódios', value: String(tv.number_of_episodes) },
    { label: 'Status', value: tv.in_production ? 'Ativa' : 'Encerrada' },
  ];
  if (runtime) items.push({ label: 'Duração', value: runtime });
  return <StatBar items={items} />;
}
