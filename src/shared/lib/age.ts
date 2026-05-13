export function calculateAge(birthday?: string | null, deathday?: string | null): string | null {
  if (!birthday) return null;
  const start = new Date(birthday).getTime();
  const end = (deathday ? new Date(deathday) : new Date()).getTime();
  const years = Math.floor((end - start) / (1000 * 60 * 60 * 24 * 365.25));
  if (!Number.isFinite(years) || years < 0) return null;
  return `${years} anos`;
}
