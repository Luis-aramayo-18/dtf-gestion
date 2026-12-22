export type DashboardRange = "today" | "7d" | "month" | "prev_month";

export interface DashboardKpis {
  income_total: number;
  income_cash: number;
  income_transfer: number;
  expense_total: number;
  orders_total: number;
  orders_pending: number;
  meters_total: number;
}

export interface ServiceMetric {
  service_id: string;
  service_name: string;
  roll_width_cm?: number | null;
  orders_count: number;
  meters_total: number;
  revenue_total: number;
}

export interface CashFlowPoint {
  label: string; // ej. "12 dic", "Lun", "10:00"
  income: number;
  expense: number;
}

export interface RecentOrderItem {
  id: string;
  customer_name: string;
  service_name: string;
  meters: number;
  total_amount: number;
  status: string; // ej. "pending" | "in_progress" | "completed" | "delivered"
  created_at: string;
}

export interface CurrentCashSnapshot {
  expected_cash: number;
  expected_transfer: number;
  last_closed_at?: string | null;
  last_difference?: number | null;
}

export interface DashboardData {
  kpis: DashboardKpis;
  services: ServiceMetric[];
  cash_flow: CashFlowPoint[];
  recent_orders: RecentOrderItem[];
  current_cash: CurrentCashSnapshot;
}