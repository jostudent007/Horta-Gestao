import { BottomSheet } from '../ui/BottomSheet';

interface RevalidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  semester: string;
  targetName?: string;
  isCoordinatorAction?: boolean;
  onConfirm: () => void;
}

export function RevalidationModal({
  isOpen,
  onClose,
  semester,
  targetName,
  isCoordinatorAction = false,
  onConfirm,
}: RevalidationModalProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} ariaLabel="Revalidação semestral">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
          Comunidade ativa · D04
        </p>
        <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
          Revalidação semestral
        </h3>
      </div>

      <div className="bg-cream border border-line rounded-2xl p-3.5 space-y-1.5 text-xs text-ink-muted">
        <p className="font-semibold text-ink">
          {isCoordinatorAction
            ? 'Confirmar permanência dos vínculos pendentes na Horta Comunitária.'
            : `Confirme sua permanência${targetName ? `, ${targetName},` : ''} na Horta Comunitária.`}
        </p>
        <p>
          Semestre de referência: <strong className="text-ink">{semester}</strong>
        </p>
        <p>
          A confirmação mantém seu acesso ativo aos espaços de comunicação e preserva seu histórico
          de presenças e relatórios.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
        >
          Confirmar permanência
        </button>
      </div>
    </BottomSheet>
  );
}
