export type PaymentMethod = "cash" | "transfer";

export const PAYMENT_METHOD_OPTIONS: ReadonlyArray<{
  value: PaymentMethod;
  label: string;
}> = [
  { value: "cash", label: "Efectivo" },
  { value: "transfer", label: "Transferencia" },
];

export type OrderStatus =
  | "production"
  | "ready"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_OPTIONS: ReadonlyArray<{
  value: OrderStatus;
  label: string;
}> = [
  { value: "production", label: "En producción" },
  { value: "ready", label: "Listo" },
  { value: "delivered", label: "Entregado" },
  { value: "cancelled", label: "Cancelado" },
];

export interface Client {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

export interface OrderService {
  id?: string;
  name: string;
  unit_type?: string;
  roll_width_cm: number;
  price_per_unit?: number;
  cost_per_unit?: number;
  is_active?: boolean;
}

export interface Order {
  id: string;
  client_id: string;
  service_id: string;
  meters: number;
  subtotal?: number;
  discount?: number;
  total: number;
  deposit?: number;
  balance_due?: number;
  payment_method?: PaymentMethod | null;
  status: OrderStatus;
  notes?: string;
  created_at: string;
  updated_at?: string;
  clients?: Client;
  services?: OrderService;
  notified_at?: string | null;
}

export interface RpcResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export interface OrderItemInput {
  service_id: string;
  meters: number;
  unit_price: number;
  subtotal: number;
}

export interface GetOrdersParams {
  clientId?: string | null;
  serviceId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  search?: string | null;
  limit?: number;
  offset?: number;
}

export interface UpdateOrderStatusPayload {
  orderId: string;
  status: OrderStatus;
  notifyWhatsApp: boolean;
  paymentAmount?: number;
  paymentMethod?: PaymentMethod;
}
