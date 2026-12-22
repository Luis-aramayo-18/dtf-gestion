export type CashMovementType = "income" | "expense";
export type CashPaymentMethod = "cash" | "transfer";
export type CashMovementSource = "payment" | "expense";

export interface CashMovement {
  id: string;
  source: CashMovementSource;
  type: CashMovementType;
  category: string;
  description: string;
  payment_method: CashPaymentMethod;
  amount: number;
  order_id?: string | null;
  created_at: string;
}

export interface CashSummary {
  opening_cash: number;
  income_cash: number;
  income_transfer: number;
  expense_cash: number;
  expense_transfer: number;
  total_income: number;
  total_expenses: number;
  expected_cash: number;
  expected_transfer: number;
  net_balance: number;
}

export interface CashClosure {
  id: string;
  opened_at: string;
  closed_at: string;
  opening_cash: number;
  expected_cash: number;
  counted_cash: number;
  cash_difference: number;
  expected_transfer: number;
  total_income: number;
  total_expenses: number;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface CashFilters {
  type: "all" | CashMovementType;
  paymentMethod: "all" | CashPaymentMethod;
  startDate: string;
  endDate: string;
}

export interface CreateExpenseInput {
  description: string;
  category: string;
  payment_method: CashPaymentMethod;
  amount: number;
  notes?: string | null;
}

export interface CreateCashClosureInput {
  opened_at?: string;
  opening_cash?: number;
  counted_cash: number;
  notes?: string | null;
}

export interface RpcResult<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}