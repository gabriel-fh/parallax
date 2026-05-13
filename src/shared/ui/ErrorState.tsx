import { EmptyState } from './EmptyState';

interface Props {
  title?: string;
  description?: string;
}

export function ErrorState({
  title = 'Falha ao carregar',
  description = 'Não conseguimos consultar o TMDB. Tente novamente em instantes.',
}: Props) {
  return <EmptyState icon="alert-circle" title={title} description={description} />;
}
