import { useState } from "react";

import type {
  Order,
  UpdateOrderStatusPayload,
  RpcResponse,
} from "../types/orders";

import { OrderRow } from "./OrderRow";
import { OrderStatusModal } from "./OrderStatusModal";
import { Spinner } from "../../loading/components/Spinner";

import { buildOrderReadyWhatsAppUrl } from "../../../utils/whatsapp";
import { useInfiniteScroll } from "../../../utils/useInfiniteScroll";
import {
  getOrderItemsSummary,
  getOrderTotalMeters,
  getRemainingAmount,
} from "../utils/orderHelpers";

interface OrdersTableProps {
  hasMore: boolean;
  loadingMore: boolean;
  loadingOrders: boolean;
  orders: Order[];
  onStatusChange: (
    payload: UpdateOrderStatusPayload,
  ) => Promise<RpcResponse | boolean | void> | void;
  onNotifyOrder: (orderId: string) => void;
  loadMoreOrders: () => Promise<void>;
}

const TABLE_HEADERS: ReadonlyArray<{ label: string; align?: "right" }> = [
  { label: "Cliente" },
  { label: "Servicio" },
  { label: "Metros", align: "right" },
  { label: "Subtotal", align: "right" },
  { label: "Descuento", align: "right" },
  { label: "Total", align: "right" },
  { label: "Seña", align: "right" },
  { label: "A pagar", align: "right" },
  { label: "Pago" },
  { label: "Notificación" },
  { label: "Fecha" },
  { label: "Estado" },
];

export function OrdersTable({
  orders,
  onStatusChange,
  onNotifyOrder,
  hasMore,
  loadingMore,
  loadingOrders,
  loadMoreOrders,
}: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const sentinelRef = useInfiniteScroll({
    enabled: hasMore && !loadingOrders,
    isLoading: loadingMore,
    onLoadMore: loadMoreOrders,
    rootMargin: "240px",
  });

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

  const handleNotifyClick = (order: Order) => {
    if (order.status !== "ready") return;

    const total = Number(order.total ?? 0);
    const deposit = Number(order.deposit ?? 0);
    const finalPrice = getRemainingAmount(order);

    const whatsappUrl = buildOrderReadyWhatsAppUrl({
      phone: order.clients?.phone,
      clientName: order.clients?.name,
      serviceName: getOrderItemsSummary(order),
      meters: getOrderTotalMeters(order),
      total: deposit > 0 ? finalPrice : total,
    });

    if (!whatsappUrl) {
      alert("Este cliente no tiene un número de teléfono válido cargado.");
      return;
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    onNotifyOrder(order.id);
  };

  if (orders.length === 0 && !loadingOrders) {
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

  return (
    <>
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/50 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {TABLE_HEADERS.map((header) => (
                  <th
                    key={header.label}
                    className={`py-3.5 px-4 ${
                      header.align === "right" ? "text-right" : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
              {orders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onSelectOrder={setSelectedOrder}
                  onNotifyClick={handleNotifyClick}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div ref={sentinelRef} className="h-4 w-full" aria-hidden="true" />

        {loadingMore && (
          <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            <Spinner />
            <span>Cargando más pedidos...</span>
          </div>
        )}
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