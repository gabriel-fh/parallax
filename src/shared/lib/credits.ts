import type { CastMember, CrewMember } from '@/src/data/api/types';

export interface NormalizedCreditMember {
  id: number;
  name: string;
  role: string;
  profile_path: string | null;
}

export const castRole = (m: Partial<CastMember> & { roles?: { character: string }[] }): string =>
  m.character ?? m.roles?.[0]?.character ?? '';

export const crewRole = (
  m: Partial<CrewMember> & { jobs?: { job: string }[] },
): string => m.job ?? m.jobs?.[0]?.job ?? m.department ?? '';

export const normalizeCast = (
  list: readonly (Partial<CastMember> & { id: number; name: string; roles?: { character: string }[] })[],
): NormalizedCreditMember[] =>
  list.map((m) => ({
    id: m.id,
    name: m.name,
    role: castRole(m),
    profile_path: m.profile_path ?? null,
  }));

export const normalizeCrew = (
  list: readonly (Partial<CrewMember> & { id: number; name: string; jobs?: { job: string }[] })[],
): NormalizedCreditMember[] =>
  list.map((m) => ({
    id: m.id,
    name: m.name,
    role: crewRole(m),
    profile_path: m.profile_path ?? null,
  }));
