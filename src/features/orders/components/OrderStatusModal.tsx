import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type RpcResponse,
  type UpdateOrderStatusPayload,
} from "../types/orders";
import { buildOrderReadyWhatsAppUrl } from "../../../utils/whatsapp";

import { Modal } from "../../../components/Modal";
import { ActionButton } from "../../../components/ActionButton";
import {
  SelectDropdown,
  type SelectDropdownOption,
} from "../../../components/SelectDropdown";

interface OrderStatusModalProps {
  order: Order | null;
  submitting?: boolean;
  onClose: () => void;
  onConfirm: (
    payload: UpdateOrderStatusPayload,
  ) => Promise<RpcResponse | boolean | void>;
}

const STATUS_DOT: Record<OrderStatus, string> = {
  production: "bg-blue-500",
  ready: "bg-purple-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
};

const PAYMENT_DOT: Record<PaymentMethod, string> = {
  cash: "bg-emerald-500",
  transfer: "bg-sky-500",
};

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function getRemainingAmount(order: Order): number {
  if (typeof order.balance_due === "number") {
    return Math.max(0, Number(order.balance_due.toFixed(2)));
  }
  const paid = Number(order.deposit || 0);
  return Math.max(0, Number((Number(order.total || 0) - paid).toFixed(2)));
}

export function OrderStatusModal({
  order,
  submitting = false,
  onClose,
  onConfirm,
}: OrderStatusModalProps) {
  const [status, setStatus] = useState<OrderStatus>("production");
  const [notifyWhatsApp, setNotifyWhatsApp] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [error, setError] = useState<string | null>(null);
  const isNotified = Boolean(order?.notified_at);

  useEffect(() => {
    if (!order) return;
    setStatus(order.status);
    setNotifyWhatsApp(true);
    setPaymentMethod(order.payment_method ?? "cash");
    setError(null);
  }, [order]);

  if (!order) return null;

  const remainingAmount = getRemainingAmount(order);
  const clientName = order.clients?.name || "Cliente sin nombre";

  const statusOptions: SelectDropdownOption<OrderStatus>[] =
    ORDER_STATUS_OPTIONS.map((opt) => ({
      value: opt.value,
      label: opt.label,
      dotClass: STATUS_DOT[opt.value],
    }));

  const paymentOptions: SelectDropdownOption<PaymentMethod>[] =
    PAYMENT_METHOD_OPTIONS.map((opt) => ({
      value: opt.value,
      label: opt.label,
      dotClass: PAYMENT_DOT[opt.value],
    }));

  const handleStatusChange = (nextStatus: OrderStatus) => {
    setStatus(nextStatus);
    setError(null);
    if (nextStatus === "delivered") {
      setPaymentMethod(order.payment_method ?? "cash");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (status === "delivered" && remainingAmount > 0 && !paymentMethod) {
      setError("Seleccioná un método de pago para registrar el cobro.");
      return;
    }

    const shouldNotify = status === "ready" && !isNotified && notifyWhatsApp;
    const waUrl = shouldNotify
      ? buildOrderReadyWhatsAppUrl({
          phone: order.clients?.phone, // ajustá si tu tipo Order usa otro campo
          clientName: order.clients?.name,
          serviceName: order.services?.name, // opcional según tu tipo Order
          meters: order.meters,
          total: remainingAmount,
        })
      : null;

    // Abre la pestaña antes del await para reducir bloqueos de pop-up en móvil
    const popupRef = waUrl ? window.open("", "_blank") : null;

    const result = await onConfirm({
      orderId: order.id,
      status,
      notifyWhatsApp: shouldNotify && Boolean(waUrl),
      paymentAmount: status === "delivered" ? remainingAmount : undefined,
      paymentMethod: status === "delivered" ? paymentMethod : undefined,
    });

    if (result === false) {
      popupRef?.close();
      setError("No se pudo actualizar el estado de la orden.");
      return;
    }

    if (
      result &&
      typeof result === "object" &&
      "success" in result &&
      result.success === false
    ) {
      popupRef?.close();
      setError(
        result.message || "No se pudo actualizar el estado de la orden.",
      );
      return;
    }

    if (waUrl) {
      if (popupRef) {
        popupRef.location.href = waUrl;
      } else {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    }

    onClose();
  };

  return (
    <Modal isOpen={Boolean(order)} onClose={onClose} maxWidth="md">
      {/* HEADER */}
      <header className="flex items-end justify-between gap-4 pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-gray-400 dark:text-gray-500 mb-0.5">
            Cliente
          </span>
          <h2 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white truncate">
            {clientName}
          </h2>
        </div>

        <div className="text-right shrink-0">
          <span className="block text-[11px] font-medium text-gray-400 dark:text-gray-500 mb-0.5">
            Total
          </span>
          <span className="text-lg font-extrabold tracking-tight text-orange-600 dark:text-orange-400 tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        {/* MAIN */}
        <main className="flex-1 min-h-0 overflow-y-auto px-4 space-y-4 py-2">
          {error && (
            <div className="px-3 py-2 rounded-xl text-xs bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              {error}
            </div>
          )}

          {/* Selector de estado */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
              Estado
            </label>
            <SelectDropdown
              value={status}
              options={statusOptions}
              onChange={handleStatusChange}
            />
          </div>

          {/* Contenido dinámico animado */}
          <AnimatePresence mode="wait">
            {status === "ready" && (
              <motion.div
                key="ready-panel"
                initial={{ opacity: 0, height: 0, y: 6 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <label
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 select-none transition-colors ${
                    isNotified ? "opacity-75 cursor-default" : "cursor-pointer"
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                    <MessageCircle size={16} className="text-emerald-500" />
                    <span>
                      {isNotified
                        ? "Ya notificado por WhatsApp"
                        : "Notificar por WhatsApp"}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    disabled={isNotified}
                    checked={isNotified ? true : notifyWhatsApp}
                    onChange={(e) => {
                      if (!isNotified) {
                        setNotifyWhatsApp(e.target.checked);
                      }
                    }}
                    className={`w-4 h-4 rounded accent-orange-600 ${
                      isNotified ? "cursor-default" : "cursor-pointer"
                    }`}
                  />
                </label>
              </motion.div>
            )}

            {status === "delivered" && (
              <motion.div
                key="delivered-panel"
                initial={{ opacity: 0, height: 0, y: 6 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -4 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="space-y-3"
              >
                {/* Card del monto a cobrar (solo lectura) */}
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-950 border border-orange-500/25 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-gray-500 dark:text-gray-400">
                      Monto a cobrar
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                      Seña: {formatCurrency(order.deposit ?? 0)}
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white tabular-nums">
                    {formatCurrency(remainingAmount)}
                  </p>
                </div>

                {/* Selector de método de pago debajo */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
                    Método de pago
                  </label>
                  <SelectDropdown
                    value={paymentMethod}
                    options={paymentOptions}
                    onChange={setPaymentMethod}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* FOOTER */}
        <footer className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
          <ActionButton
            type="submit"
            disabled={submitting}
            className="w-full justify-center py-2.5 rounded-xl text-sm font-semibold bg-orange-600 hover:bg-orange-700 text-white"
          >
            {submitting ? "Guardando..." : "Confirmar"}
          </ActionButton>
        </footer>
      </form>
    </Modal>
  );
}