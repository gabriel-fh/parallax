import { forwardRef, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { palette, radii, spacing } from '@/src/shared/theme';

/** Ref exposta — use `ref.current?.present()` / `dismiss()`. */
export type AppBottomSheetRef = BottomSheetModal;

interface Props {
  children: React.ReactNode;
  onDismiss?: () => void;
}

/**
 * Bottom sheet padrão do app (@gorhom/bottom-sheet) — tamanho dinâmico,
 * backdrop com fade e gesto de arrastar para fechar. Reutilizável em
 * qualquer tela; requer o BottomSheetModalProvider no layout raiz.
 */
export const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  function AppBottomSheet({ children, onDismiss }, ref) {
    const insets = useSafeAreaInsets();

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.7}
          pressBehavior="close"
        />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={ref}
        enableDynamicSizing
        backdropComponent={renderBackdrop}
        backgroundStyle={{
          backgroundColor: palette.surface,
          borderRadius: radii.xl,
          borderWidth: 1,
          borderColor: palette.borderStrong,
        }}
        handleIndicatorStyle={{
          backgroundColor: palette.borderStrong,
          width: 36,
        }}
        onDismiss={onDismiss}
      >
        <BottomSheetView
          style={{
            paddingHorizontal: spacing.screen,
            paddingBottom: insets.bottom + spacing.block,
          }}
        >
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);
