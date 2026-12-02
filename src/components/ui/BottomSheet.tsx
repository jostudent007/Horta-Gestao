import { useEffect, type ReactNode } from 'react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  ariaLabel?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  children,
  ariaLabel = 'Janela de diálogo',
}: BottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className="fixed-overlay-frame z-50 bg-ink/45 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full bg-white rounded-t-[24px] border-t border-x border-line shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden animate-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 safe-modal-bottom space-y-4 overflow-y-auto">
          <div className="w-10 h-1 bg-line rounded-full mx-auto -mt-1" />
          {children}
        </div>
      </div>
    </div>
  );
}
