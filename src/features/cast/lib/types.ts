import type { NormalizedCreditMember } from '@/src/shared/lib';

export type SourceKind = 'cast' | 'crew' | 'guest';
export type CastTab = 'all' | 'cast' | 'crew' | 'guest';

export type CastMemberInput = NormalizedCreditMember;
export type TaggedMember = CastMemberInput & { source: SourceKind };

export const tag = (
  arr: CastMemberInput[],
  source: SourceKind,
): TaggedMember[] => arr.map((m) => ({ ...m, source }));
