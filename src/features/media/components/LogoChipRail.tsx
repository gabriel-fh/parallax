import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { HorizontalScroll, LogoChip, Section } from '@/src/shared/ui';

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
  onItemPress?: (item: Entity) => void;
}

export function LogoChipRail({ title, items, fallbackIcon, onItemPress }: Props) {
  if (!items || items.length === 0) return null;
  return (
    <Section title={title}>
      <HorizontalScroll gap={8}>
        {items.map((item) =>
          onItemPress ? (
            <Pressable
              key={item.id}
              onPress={() => onItemPress(item)}
              style={({ pressed }) => (pressed ? { opacity: 0.7 } : null)}
            >
              <LogoChip
                name={item.name}
                logoPath={item.logo_path}
                fallbackIcon={fallbackIcon}
              />
            </Pressable>
          ) : (
            <LogoChip
              key={item.id}
              name={item.name}
              logoPath={item.logo_path}
              fallbackIcon={fallbackIcon}
            />
          ),
        )}
      </HorizontalScroll>
    </Section>
  );
}
