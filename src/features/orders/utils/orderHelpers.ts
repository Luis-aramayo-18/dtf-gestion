import type { Order, OrderItemInput } from "../types/orders";

export interface OrderDisplayItem {
  serviceId?: string;
  name: string;
  meters: number;
  unitPrice?: number;
  subtotal?: number;
}

export function getRemainingAmount(order: Order): number {
  if (typeof order.balance_due === "number") {
    return Math.max(0, Number(order.balance_due.toFixed(2)));
  }
  const paid = Number(order.deposit || 0);
  return Math.max(0, Number((Number(order.total || 0) - paid).toFixed(2)));
}

export function getOrderItems(order: Order): OrderDisplayItem[] {
  if (order.order_items && order.order_items.length > 0) {
    return order.order_items.map((item) => ({
      serviceId: item.service_id,
      name: item.services?.name ?? "Servicio DTF",
      meters: Number(item.meters ?? 0),
      unitPrice: Number(item.unit_price ?? 0),
      subtotal: Number(item.subtotal ?? 0),
    }));
  }

  if (order.services || typeof order.meters === "number") {
    return [
      {
        serviceId: order.service_id ?? order.services?.id,
        name: order.services?.name ?? "Servicio DTF",
        meters: Number(order.meters ?? 0),
        unitPrice: order.services?.price_per_unit,
        subtotal: order.subtotal ?? order.total,
      },
    ];
  }

  return [];
}

export function getOrderTotalMeters(order: Order): number {
  const total = getOrderItems(order).reduce(
    (acc, item) => acc + Number(item.meters || 0),
    0,
  );
  return Number(total.toFixed(2));
}

export function getOrderItemsSummary(order: Order): string {
  const items = getOrderItems(order);
  if (items.length === 0) return "Sin servicios";

  return items.map((item) => `${item.name} (${item.meters}m)`).join(" + ");
}

export function calculateOrderTotals(
  items: OrderItemInput[],
  discount = 0,
): { subtotal: number; discount: number; total: number } {
  const subtotal = Number(
    items.reduce((acc, item) => acc + Number(item.subtotal || 0), 0).toFixed(2),
  );
  const safeDiscount = Math.min(Math.max(0, Number(discount || 0)), subtotal);
  const total = Math.max(0, Number((subtotal - safeDiscount).toFixed(2)));

  return { subtotal, discount: safeDiscount, total };
}
