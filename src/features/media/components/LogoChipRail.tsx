import { HorizontalScroll, LogoChip, Section } from '@/src/shared/ui';
import { Feather } from '@expo/vector-icons';

type FeatherIcon = keyof typeof Feather.glyphMap;

interface Entity {
  id: number;
  name: string;
  logo_path: string | null;
}

interface Props {
  title: string;
  items: Entity[];
  fallbackIcon?: FeatherIcon;
}

export function LogoChipRail({ title, items, fallbackIcon }: Props) {
  if (!items || items.length === 0) return null;
  return (
    <Section title={title}>
      <HorizontalScroll gap={8}>
        {items.map((i) => (
          <LogoChip
            key={i.id}
            name={i.name}
            logoPath={i.logo_path}
            fallbackIcon={fallbackIcon}
          />
        ))}
      </HorizontalScroll>
    </Section>
  );
}
