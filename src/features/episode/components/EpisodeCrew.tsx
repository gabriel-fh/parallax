import { StyleSheet, View } from 'react-native';
import { CreditLine } from './CreditLine';
import type { CrewMember } from '@/src/data/api/types';

interface Props {
  crew?: CrewMember[];
}

const WRITER_JOBS = new Set(['Writer', 'Screenplay']);

export function EpisodeCrew({ crew }: Props) {
  const directors = (crew ?? []).filter((c) => c.job === 'Director');
  const writers = (crew ?? []).filter(
    (c) => c.department === 'Writing' || WRITER_JOBS.has(c.job),
  );
  if (directors.length === 0 && writers.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <CreditLine label="Direção" names={directors.map((d) => d.name)} />
      <CreditLine label="Roteiro" names={writers.map((w) => w.name)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, marginTop: 32, gap: 14 },
});
