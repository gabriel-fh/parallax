import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { palette } from '@/src/shared/theme';
import { EmptyState, PillGroup, type PillOption } from '@/src/shared/ui';
import { CastListHeader } from './components/CastListHeader';
import { CastVirtualizedGrid } from './components/CastVirtualizedGrid';
import { tag, type CastMemberInput, type CastTab, type TaggedMember } from './lib/types';

export interface CastListViewProps {
  eyebrow: string;
  title: string;
  cast: CastMemberInput[];
  crew: CastMemberInput[];
  guests?: CastMemberInput[];
}

export function CastListView({
  eyebrow,
  title,
  cast,
  crew,
  guests = [],
}: CastListViewProps) {
  const [tab, setTab] = useState<CastTab>('all');

  const all: TaggedMember[] = useMemo(
    () => [...tag(cast, 'cast'), ...tag(guests, 'guest'), ...tag(crew, 'crew')],
    [cast, crew, guests],
  );

  const items: TaggedMember[] = useMemo(() => {
    switch (tab) {
      case 'cast':
        return tag(cast, 'cast');
      case 'crew':
        return tag(crew, 'crew');
      case 'guest':
        return tag(guests, 'guest');
      default:
        return all;
    }
  }, [tab, cast, crew, guests, all]);

  const options: PillOption<CastTab>[] = useMemo(() => {
    const list: PillOption<CastTab>[] = [
      { value: 'all', label: 'Tudo', count: all.length },
      { value: 'cast', label: 'Elenco', count: cast.length },
    ];
    if (guests.length > 0) {
      list.push({ value: 'guest', label: 'Participações', count: guests.length });
    }
    list.push({ value: 'crew', label: 'Equipe técnica', count: crew.length });
    return list.filter((p) => (p.count ?? 0) > 0);
  }, [all, cast, crew, guests]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <CastListHeader eyebrow={eyebrow} title={title} />
      <PillGroup options={options} value={tab} onChange={setTab} bordered />
      {items.length === 0 ? (
        <EmptyState title="Nenhum registro disponível." />
      ) : (
        <CastVirtualizedGrid items={items} resetSignal={tab} />
      )}
    </View>
  );
}
