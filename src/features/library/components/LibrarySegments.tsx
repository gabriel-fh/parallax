import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { fonts, palette, radii, spacing } from '@/src/shared/theme';
import { Text } from '@/src/shared/ui';
import type { LibrarySegment } from '../lib/useLibraryViewModel';

export interface SegmentOption {
  value: LibrarySegment;
  label: string;
  count: number;
}

interface Props {
  options: SegmentOption[];
  value: LibrarySegment;
  onChange: (value: LibrarySegment) => void;
}

/** Controle segmentado da Biblioteca — 4 abas de largura igual. */
export function LibrarySegments({ options, value, onChange }: Props) {
  return (
    <View style={styles.track}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (active) return;
              Haptics.selectionAsync().catch(() => {});
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.cell, active && styles.cellActive]}
          >
            <Text
              numberOfLines={1}
              style={[styles.label, { color: active ? palette.bg : palette.textSecondary }]}
            >
              {option.label}
            </Text>
            <Text
              style={[styles.count, { color: active ? palette.bg : palette.textMuted }]}
            >
              {option.count}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    marginHorizontal: spacing.screen,
    padding: 4,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    gap: 4,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: radii.md,
    gap: 2,
  },
  cellActive: {
    backgroundColor: palette.text,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: -0.1,
  },
  count: {
    fontFamily: fonts.mono,
    fontSize: 10,
    lineHeight: 12,
  },
});
