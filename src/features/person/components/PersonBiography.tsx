import { InlineOverview } from '@/src/features/media';

interface Props {
  text?: string | null;
}

export function PersonBiography({ text }: Props) {
  return <InlineOverview text={text} />;
}
