import {
  ORDER_STATUS_OPTIONS,
  type OrderStatus,
  type PaymentMethod,
} from "../types/orders";

export type PaymentStyleKey = PaymentMethod | "empty";

export const PAYMENT_SELECT_STYLES: Record<PaymentStyleKey, string> = {
  cash: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  transfer:
    "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  empty:
    "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700",
};

export const STATUS_STYLES: Record<OrderStatus, string> = {
  production:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  ready:
    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  delivered:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  cancelled:
    "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

export const STATUS_LABELS = Object.fromEntries(
  ORDER_STATUS_OPTIONS.map((option) => [option.value, option.label]),
) as Record<OrderStatus, string>;