import { useState, type FormEvent } from "react";
import { CheckCircle2, AlertTriangle, WalletCards } from "lucide-react";
import { Modal } from "../../../components/Modal";
import { ModalHeader } from "../../../components/ModalHeader";
import { ActionButton } from "../../../components/ActionButton";
import type {
  CashSummary,
  CreateCashClosureInput,
  RpcResult,
} from "../types/cash";

interface CashClosureModalProps {
  isOpen: boolean;
  summary: CashSummary;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (input: CreateCashClosureInput) => Promise<RpcResult>;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function CashClosureModal({
  isOpen,
  summary,
  submitting,
  onClose,
  onConfirm,
}: CashClosureModalProps) {
  const [openingCash, setOpeningCash] = useState("0");
  const [countedCash, setCountedCash] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const numericOpening = Math.max(0, Number(openingCash) || 0);
  const expectedTotalCash = Number(
    (summary.expected_cash + numericOpening).toFixed(2),
  );
  const numericCounted = Number(countedCash);
  const hasCountedValue =
    countedCash.trim() !== "" && Number.isFinite(numericCounted);
  const difference = hasCountedValue
    ? Number((numericCounted - expectedTotalCash).toFixed(2))
    : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!hasCountedValue || numericCounted < 0) {
      setFormError("Ingresá el monto de efectivo físico contado.");
      return;
    }

    const res = await onConfirm({
      opening_cash: numericOpening,
      counted_cash: numericCounted,
      notes: notes.trim() || null,
    });

    if (!res.success) {
      setFormError(res.message || "No se pudo cerrar la caja.");
      return;
    }

    setOpeningCash("0");
    setCountedCash("");
    setNotes("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="h-full flex flex-col min-h-0">
        {/* HEADER */}
        <div className="pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
          <ModalHeader
            title="Cierre y Arqueo de Caja"
            subtitle="Verificá el efectivo físico contra los movimientos del turno"
            icon={<WalletCards size={18} />}
          />
        </div>

        {/* FORM con flex-col y min-h-0 para que el main pueda scrollear */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          {/* MAIN scrolleable */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 space-y-4">
            {formError && (
              <div className="p-3 rounded-xl text-xs bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                {formError}
              </div>
            )}

            {/* Resumen del turno */}
            <div className="bg-gray-50/90 dark:bg-gray-950/70 border border-gray-200/80 dark:border-gray-800/90 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                <span>Ingresos en efectivo</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                  +{formatCurrency(summary.income_cash)}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                <span>Egresos en efectivo</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                  -{formatCurrency(summary.expense_cash)}
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                <span>Transferencias netas (referencia)</span>
                <span className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                  {formatCurrency(summary.expected_transfer)}
                </span>
              </div>

              <div className="pt-2.5 mt-1 border-t border-gray-200/80 dark:border-gray-800 flex items-center justify-between text-sm font-semibold text-gray-900 dark:text-white">
                <span>Efectivo esperado</span>
                <span className="text-orange-600 dark:text-orange-400 tabular-nums">
                  {formatCurrency(expectedTotalCash)}
                </span>
              </div>
            </div>

            {/* Inputs de arqueo */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Cambio inicial ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Efectivo contado ($) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={countedCash}
                  onChange={(e) => setCountedCash(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Resultado de diferencia en vivo */}
            {hasCountedValue && (
              <div
                className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-medium ${
                  difference === 0
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    : difference > 0
                      ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
                      : "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {difference === 0 ? (
                    <>
                      <CheckCircle2 size={14} />
                      Caja cuadrada sin diferencias
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} />
                      {difference > 0 ? "Sobrante de caja" : "Faltante de caja"}
                    </>
                  )}
                </span>

                <span className="text-sm font-bold tabular-nums">
                  {difference > 0 ? "+" : ""}
                  {formatCurrency(difference)}
                </span>
              </div>
            )}

            {/* Observaciones */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Observaciones (opcional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Se dejó cambio para mañana..."
                className="w-full px-3.5 py-1.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white resize-none focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* FOOTER fijo */}
          <div className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
            <ActionButton
              type="submit"
              disabled={submitting}
              className="w-full justify-center"
            >
              {submitting ? "Cerrando caja..." : "Confirmar Cierre"}
            </ActionButton>
          </div>
        </form>
      </div>
    </Modal>
  );
}
