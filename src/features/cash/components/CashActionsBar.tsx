import { Lock, Plus } from "lucide-react";
import { ActionButton } from "../../../components/ActionButton"; 

interface CashActionsBarProps {
  onOpenClosure: () => void;
  onOpenExpense: () => void;
  disabled?: boolean;
}

export function CashActionsBar({
  onOpenClosure,
  onOpenExpense,
  disabled = false,
}: CashActionsBarProps) {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={onOpenClosure}
        disabled={disabled}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
      >
        <Lock size={15} />
        Cerrar Caja
      </button>

      <ActionButton
        type="button"
        onClick={onOpenExpense}
        disabled={disabled}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-orange-600 hover:bg-orange-700 text-white shadow-xs transition-colors cursor-pointer"
      >
        <Plus size={16} />
        Registrar Egreso
      </ActionButton>
    </div>
  );
}