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
  /**
   * Altura fixa do sheet (ex. `['86%']`). Sem ela, o sheet se dimensiona pelo
   * conteúdo. Com ela, o conteúdo controla o próprio scroll — use
   * `BottomSheetScrollView` na parte rolável.
   */
  snapPoints?: (string | number)[];
}

/**
 * Bottom sheet padrão do app (@gorhom/bottom-sheet) — tamanho dinâmico,
 * backdrop com fade e gesto de arrastar para fechar. Reutilizável em
 * qualquer tela; requer o BottomSheetModalProvider no layout raiz.
 */
export const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  function AppBottomSheet({ children, onDismiss, snapPoints }, ref) {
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
        enableDynamicSizing={!snapPoints}
        snapPoints={snapPoints}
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
            flex: snapPoints ? 1 : undefined,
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
