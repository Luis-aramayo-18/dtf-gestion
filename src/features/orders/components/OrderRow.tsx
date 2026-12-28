import { MessageCircle, Check } from "lucide-react";

import type { Order } from "../types/orders";

import {
  PAYMENT_SELECT_STYLES,
  STATUS_LABELS,
  STATUS_STYLES,
} from "../hooks/ordersTableConfig";

import {
  getOrderItemsSummary,
  getOrderTotalMeters,
  getRemainingAmount,
} from "../utils/orderHelpers";

import { formatShortDate } from "../../../utils/shortDate";
import { formatCurrency } from "../../../utils/amount";

interface OrderRowProps {
  order: Order;
  onSelectOrder: (order: Order) => void;
  onNotifyClick: (order: Order) => void;
}

function formatMeters(value: number): string {
  return `${Number(value ?? 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} m`;
}

export function OrderRow({
  order,
  onSelectOrder,
  onNotifyClick,
}: OrderRowProps) {
  const badgeStyle = STATUS_STYLES[order.status] || PAYMENT_SELECT_STYLES.empty;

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
  const finalPrice = getRemainingAmount(order);

  const items = order.order_items ?? [];
  const hasMultipleItems = items.length > 1;
  const totalMeters = getOrderTotalMeters(order);
  const itemsSummary = getOrderItemsSummary(order);

  const serviceNames = hasMultipleItems
    ? items.map((item) => item.services?.name || "Servicio")
    : [items[0]?.services?.name || itemsSummary];

  const serviceMeters = hasMultipleItems
    ? items.map((item) => Number(item.meters ?? 0))
    : [totalMeters];

  const paymentStyle = order.payment_method
    ? PAYMENT_SELECT_STYLES[order.payment_method]
    : PAYMENT_SELECT_STYLES.empty;

  return (
    <tr className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors">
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
      <td
        className="py-3.5 px-4 align-middle text-gray-700 dark:text-gray-300 max-w-60"
        title={serviceNames.join(" • ")}
      >
        {hasMultipleItems ? (
          <div className="flex flex-col gap-1">
            {serviceNames.map((name, idx) => (
              <div
                key={items[idx]?.id ?? `${items[idx]?.service_id}-${idx}`}
                className="h-5 flex items-center text-sm truncate"
              >
                {name}
              </div>
            ))}
          </div>
        ) : (
          <div className="h-5 flex items-center truncate">
            {serviceNames[0]}
          </div>
        )}
      </td>

      {/* Metros: números tenues por ítem y total en blanco con "m" */}
      <td className="py-3.5 px-4 align-middle tabular-nums whitespace-nowrap">
        {hasMultipleItems ? (
          <div className="flex items-center justify-end gap-3">
            <div className="flex flex-col items-end gap-1">
              {serviceMeters.map((mts, idx) => (
                <div
                  key={items[idx]?.id ?? `${items[idx]?.service_id}-${idx}`}
                  className="h-5 flex items-center text-xs font-medium text-gray-400 dark:text-gray-500"
                >
                  {Number(mts ?? 0).toLocaleString("es-AR", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </div>
              ))}
            </div>

            <span className="h-5 flex items-center text-sm font-semibold text-gray-900 dark:text-white">
              {formatMeters(totalMeters)}
            </span>
          </div>
        ) : (
          <div className="h-5 flex items-center justify-end text-sm font-semibold text-gray-900 dark:text-white">
            {formatMeters(totalMeters)}
          </div>
        )}
      </td>

      {/* Subtotal */}
      <td className="py-3.5 px-4 align-middle text-right text-gray-600 dark:text-gray-300 tabular-nums whitespace-nowrap">
        {formatCurrency(subtotal)}
      </td>

      {/* Descuento */}
      <td className="py-3.5 px-4 align-middle text-right text-gray-500 dark:text-gray-400 tabular-nums whitespace-nowrap">
        {discount > 0 ? `-${formatCurrency(discount)}` : "—"}
      </td>

      {/* Total */}
      <td className="py-3.5 px-4 align-middle text-right font-medium text-gray-900 dark:text-white tabular-nums whitespace-nowrap">
        {formatCurrency(total)}
      </td>

      {/* Seña */}
      <td className="py-3.5 px-4 align-middle text-right text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
        {deposit > 0 ? formatCurrency(deposit) : "—"}
      </td>

      {/* A pagar */}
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
          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${paymentStyle}`}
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
            onClick={() => onNotifyClick(order)}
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

      {/* Fecha */}
      <td className="py-3.5 px-4 align-middle text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
        {formatShortDate(order.created_at)}
      </td>

      {/* Estado */}
      <td className="py-3.5 px-4 align-middle whitespace-nowrap">
        <button
          type="button"
          disabled={isDelivered}
          onClick={() => !isDelivered && onSelectOrder(order)}
          title={
            isDelivered ? "Pedido ya entregado" : "Actualizar estado del pedido"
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
}
