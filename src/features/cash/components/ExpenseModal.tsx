import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";

import type {
  CashPaymentMethod,
  CreateExpenseInput,
  RpcResult,
} from "../types/cash";

import { Modal } from "../../../components/Modal";
import { SelectDropdown } from "../../../components/SelectDropdown";
import { ActionButton } from "../../../components/ActionButton";
import { ModalHeader } from "../../../components/ModalHeader";

interface ExpenseModalProps {
  isOpen: boolean;
  submitting: boolean;
  availableCash?: number;
  availableTransfer?: number;
  onClose: () => void;
  onSubmit: (input: CreateExpenseInput) => Promise<RpcResult>;
}

const EXPENSE_CATEGORIES = [
  "Insumos",
  "Servicios",
  "Mantenimiento",
  "Envíos",
  "Retiros",
  "Otros",
];

const PAYMENT_OPTIONS: { value: CashPaymentMethod; label: string }[] = [
  { value: "cash", label: "Efectivo" },
  { value: "transfer", label: "Transferencia" },
];

export function ExpenseModal({
  isOpen,
  submitting,
  availableCash,
  availableTransfer,
  onClose,
  onSubmit,
}: ExpenseModalProps) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Insumos");
  const [paymentMethod, setPaymentMethod] = useState<CashPaymentMethod>("cash");
  const [amount, setAmount] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const numericAmount = Number(amount);
  const currentBalance =
    paymentMethod === "cash" ? (availableCash ?? 0) : (availableTransfer ?? 0);

  const hasValidAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const projectedBalance = hasValidAmount
    ? currentBalance - numericAmount
    : currentBalance;

  const willGoNegative = hasValidAmount && projectedBalance < 0;

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numericAmount = Number(amount);
    if (!description.trim()) {
      setFormError("Ingresá una descripción del gasto.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("El monto debe ser mayor a 0.");
      return;
    }

    const res = await onSubmit({
      description: description.trim(),
      category,
      payment_method: paymentMethod,
      amount: numericAmount,
    });

    if (!res.success) {
      setFormError(res.message || "No se pudo registrar el egreso.");
      return;
    }

    setDescription("");
    setCategory("Insumos");
    setPaymentMethod("cash");
    setAmount("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
        <ModalHeader
          title="Registrar Egreso"
          subtitle="Se descontará automáticamente del arqueo actual"
          icon={<ArrowUpRight size={18} />}
        />
      </div>

      <form onSubmit={handleSubmit} >
        <div className="space-y-4 px-4 pb-4">
          {formError && (
            <div className="p-3 rounded-xl text-xs bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Descripción *
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Compra de rollo DTF 60cm"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Categoría
              </label>
              <SelectDropdown
                value={category}
                onChange={(val: string) => setCategory(val)}
                options={EXPENSE_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: cat,
                }))}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Método de pago
              </label>
              <SelectDropdown
                value={paymentMethod}
                onChange={(val: string) =>
                  setPaymentMethod(val as CashPaymentMethod)
                }
                options={PAYMENT_OPTIONS}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Monto ($) *
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {willGoNegative && (
            <div className="p-3 rounded-xl text-xs bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
              <p className="font-medium">
                El saldo de{" "}
                {paymentMethod === "cash" ? "efectivo" : "transferencia"}{" "}
                quedará en negativo
              </p>
              <p className="mt-0.5 text-[11px] opacity-90 tabular-nums">
                Disponible actual: ${currentBalance.toLocaleString("es-AR")} ·
                Saldo estimado: ${projectedBalance.toLocaleString("es-AR")}
              </p>
            </div>
          )}
        </div>

        <div className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
          <ActionButton
            type="submit"
            disabled={submitting}
            className="w-full justify-center"
          >
            {submitting ? "Guardando..." : "Guardar Egreso"}
          </ActionButton>
        </div>
      </form>
    </Modal>
  );
}
