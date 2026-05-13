export const formatYear = (date?: string | null) => {
  if (!date) return '—';
  return date.slice(0, 4);
};

export const formatDate = (date?: string | null) => {
  if (!date) return '—';
  try {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return date;
  }
};

export const formatRuntime = (minutes?: number | null) => {
  if (!minutes || minutes <= 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

export const formatRating = (value?: number | null) => {
  if (!value || value <= 0) return '—';
  return value.toFixed(1);
};

export const formatVotes = (value?: number | null) => {
  if (!value) return '0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
};

export const formatCurrency = (value?: number | null) => {
  if (!value || value <= 0) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
};

export const padTwo = (n: number) => String(n).padStart(2, '0');

export const seasonLabel = (n: number) => `S${padTwo(n)}`;
export const episodeLabel = (s: number, e: number) => `S${padTwo(s)}E${padTwo(e)}`;
