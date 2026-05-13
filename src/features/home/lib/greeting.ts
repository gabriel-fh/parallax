export function getGreeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 6) return 'Madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}
