import { useState } from "react";
import { MessageCircle, Check } from "lucide-react";

import type {
  Order,
  UpdateOrderStatusPayload,
  RpcResponse
} from "../types/orders";

import { OrderStatusModal } from "./OrderStatusModal";

import { buildOrderReadyWhatsAppUrl } from "../../../utils/whatsapp";

export type PaymentMethod = "cash" | "transfer" | null;

interface OrdersTableProps {
  orders: Order[];
  onStatusChange: (
    payload: UpdateOrderStatusPayload,
  ) => Promise<RpcResponse | boolean | void> | void;
  onNotifyOrder: (orderId: string) => void;
}

const PAYMENT_SELECT_STYLES: Record<string, string> = {
  cash: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  transfer: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  empty:
    "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700",
};

const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  production:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  ready:
    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  delivered:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  production: "En producción",
  ready: "Listo",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(dateStr: string): string {
  const normalized = dateStr.includes("T")
    ? dateStr
    : dateStr.replace(" ", "T");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  return parsed.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function OrdersTable({
  orders,
  onStatusChange,
  onNotifyOrder,
}: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleConfirmStatusChange = async (
    payload: UpdateOrderStatusPayload,
  ) => {
    setUpdatingStatus(true);
    try {
      const result = await onStatusChange(payload);

      if (payload.status === "ready" && payload.notifyWhatsApp) {
        onNotifyOrder(payload.orderId);
      }

      return result ?? true;
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          No hay pedidos para mostrar
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Probá cambiar los filtros o crear un nuevo pedido.
        </p>
      </div>
    );
  }

  const handleNotifyClick = (order: Order) => {
    if (order.status !== "ready") return;

    const total = Number(order.total ?? 0);
    const deposit = Number(order.deposit ?? 0);
    const finalPrice = Math.max(0, Number((total - deposit).toFixed(2)));

    const whatsappUrl = buildOrderReadyWhatsAppUrl({
      phone: order.clients?.phone,
      clientName: order.clients?.name,
      serviceName: order.services?.name,
      meters: order.meters,
      total: deposit > 0 ? finalPrice : total,
    });

    if (!whatsappUrl) {
      alert("Este cliente no tiene un número de teléfono válido cargado.");
      return;
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    onNotifyOrder(order.id);
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/50 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Servicio</th>
                <th className="py-3.5 px-4 text-right">Metros</th>
                <th className="py-3.5 px-4 text-right">Subtotal</th>
                <th className="py-3.5 px-4 text-right">Descuento</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-4 text-right">Seña</th>
                <th className="py-3.5 px-4 text-right">A pagar</th>
                <th className="py-3.5 px-4">Pago</th>
                <th className="py-3.5 px-4">Notificación</th>
                <th className="py-3.5 px-4">Fecha</th>
                <th className="py-3.5 px-4">Estado</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
              {orders.map((order) => {
                const badgeStyle =
                  STATUS_STYLES[order.status] ||
                  "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700";

                const isReady = order.status === "ready";
                const isDelivered = order.status === "delivered";
                const isNotified = Boolean(order.notified_at);

                const discount = Number(order.discount ?? 0);
                const total = Number(order.total ?? 0);
                const subtotal =
                  order.subtotal !== undefined && order.subtotal !== null
                    ? Number(order.subtotal)
                    : Number((total + discount).toFixed(2));
                const deposit = Number(order.deposit ?? 0);
                const finalPrice = Math.max(
                  0,
                  Number((total - deposit).toFixed(2)),
                );

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors"
                  >
                    {/* Cliente + notas */}
                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {order.clients?.name || "Cliente sin nombre"}
                      </div>
                      {order.notes && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-65">
                          {order.notes}
                        </div>
                      )}
                    </td>

                    {/* Servicio */}
                    <td className="py-3.5 px-4 align-middle text-gray-700 dark:text-gray-300">
                      {order.services?.name || "Servicio"}
                    </td>

                    {/* Metros */}
                    <td className="py-3.5 px-4 align-middle text-right font-medium text-gray-800 dark:text-gray-200 tabular-nums whitespace-nowrap">
                      {Number(order.meters).toLocaleString("es-AR", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}{" "}
                      m
                    </td>

                    {/* Subtotal (precio sin descuento) */}
                    <td className="py-3.5 px-4 align-middle text-right text-gray-600 dark:text-gray-300 tabular-nums whitespace-nowrap">
                      {formatCurrency(subtotal)}
                    </td>

                    {/* Descuento */}
                    <td className="py-3.5 px-4 align-middle text-right text-gray-500 dark:text-gray-400 tabular-nums whitespace-nowrap">
                      {discount > 0 ? `-${formatCurrency(discount)}` : "—"}
                    </td>

                    {/* Total (con descuento aplicado) */}
                    <td className="py-3.5 px-4 align-middle text-right font-medium text-gray-900 dark:text-white tabular-nums whitespace-nowrap">
                      {formatCurrency(total)}
                    </td>

                    {/* Seña */}
                    <td className="py-3.5 px-4 align-middle text-right text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {deposit > 0 ? formatCurrency(deposit) : "—"}
                    </td>

                    {/* Precio final a pagar (total - seña) */}
                    <td className="py-3.5 px-4 align-middle text-right font-semibold tabular-nums whitespace-nowrap">
                      {finalPrice === 0 && total > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Saldado
                        </span>
                      ) : (
                        <span className="text-orange-600 dark:text-orange-400">
                          {formatCurrency(finalPrice)}
                        </span>
                      )}
                    </td>

                    {/* Pago */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${
                          order.payment_method
                            ? PAYMENT_SELECT_STYLES[order.payment_method]
                            : PAYMENT_SELECT_STYLES.empty
                        }`}
                      >
                        {order.payment_method === "cash"
                          ? "Efectivo"
                          : order.payment_method === "transfer"
                            ? "Transferencia"
                            : "Sin definir"}
                      </span>
                    </td>

                    {/* Notificación */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      {isNotified ? (
                        <button
                          type="button"
                          disabled
                          title="Ya notificado"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 opacity-80 cursor-default transition-colors"
                        >
                          <Check size={13} />
                          <span>Notificado</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!isReady}
                          onClick={() => handleNotifyClick(order)}
                          title={
                            isReady
                              ? "Notificar por WhatsApp que el pedido está listo"
                              : "Disponible cuando el pedido esté Listo"
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            isReady
                              ? "bg-orange-600 hover:bg-orange-700 text-white border-orange-600 shadow-xs cursor-pointer"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-200/80 dark:border-gray-700/80 cursor-not-allowed"
                          }`}
                        >
                          <MessageCircle size={13} />
                          <span>Notificar</span>
                        </button>
                      )}
                    </td>

                    {/* Fecha (24 hs) */}
                    <td className="py-3.5 px-4 align-middle text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatShortDate(order.created_at)}
                    </td>

                    {/* Estado */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isDelivered}
                        onClick={() => {
                          if (!isDelivered) {
                            setSelectedOrder(order);
                          }
                        }}
                        title={
                          isDelivered
                            ? "Pedido ya entregado"
                            : "Actualizar estado del pedido"
                        }
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${badgeStyle} ${
                          isDelivered
                            ? "opacity-80 cursor-default"
                            : "focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                        }`}
                      >
                        {STATUS_LABELS[order.status] ?? order.status}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <OrderStatusModal
        order={selectedOrder}
        submitting={updatingStatus}
        onClose={() => setSelectedOrder(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </>
  );
}
