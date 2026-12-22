import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase/supabaseClient";
import type {
  CashClosure,
  CashFilters,
  CashMovement,
  CashSummary,
  CreateCashClosureInput,
  CreateExpenseInput,
  RpcResult,
} from "../types/cash";

const CASH_SCHEMA = "cash_rpc";

const EMPTY_SUMMARY: CashSummary = {
  opening_cash: 0,
  income_cash: 0,
  income_transfer: 0,
  expense_cash: 0,
  expense_transfer: 0,
  total_income: 0,
  total_expenses: 0,
  expected_cash: 0,
  expected_transfer: 0,
  net_balance: 0,
};

const DEFAULT_FILTERS: CashFilters = {
  type: "all",
  paymentMethod: "all",
  startDate: "",
  endDate: "",
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

export function useCash(initialFilters?: Partial<CashFilters>) {
  const [filters, setFilters] = useState<CashFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [summary, setSummary] = useState<CashSummary>(EMPTY_SUMMARY);
  const [movements, setMovements] = useState<CashMovement[]>([]);
  const [closures, setClosures] = useState<CashClosure[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  interface PaginationState {
    limit: number;
    offset: number;
    total: number;
  }

  const [pagination, setPagination] = useState<PaginationState>({
    limit: 10,
    offset: 0,
    total: 0,
  });

  const fetchCashData = useCallback(
    async (
      activeFilters: CashFilters = filters,
      pageOffset: number = 0,
      pageLimit: number = pagination.limit,
      append: boolean = false,
    ) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const rpcParams = {
          p_type: activeFilters.type === "all" ? null : activeFilters.type,
          p_payment_method:
            activeFilters.paymentMethod === "all"
              ? null
              : activeFilters.paymentMethod,
          p_start_date: activeFilters.startDate || null,
          p_end_date: activeFilters.endDate || null,
        };

        const [summaryRes, movementsRes, closuresRes] = await Promise.all([
          supabase.schema(CASH_SCHEMA).rpc("get_cash_summary", {
            p_start_date: rpcParams.p_start_date,
            p_end_date: rpcParams.p_end_date,
          }),
          supabase.schema(CASH_SCHEMA).rpc("get_cash_movements", {
            ...rpcParams,
            p_limit: pageLimit,
            p_offset: pageOffset,
          }),
          supabase.schema(CASH_SCHEMA).rpc("get_cash_closures", {
            p_limit: 20,
          }),
        ]);

        if (summaryRes.error) throw summaryRes.error;
        if (movementsRes.error) throw movementsRes.error;
        if (closuresRes.error) throw closuresRes.error;

        const summaryPayload = summaryRes.data as
          | RpcResult<CashSummary>
          | CashSummary
          | null;
        if (summaryPayload && "success" in summaryPayload) {
          setSummary(summaryPayload.data ?? EMPTY_SUMMARY);
        } else if (summaryPayload) {
          setSummary(summaryPayload);
        } else {
          setSummary(EMPTY_SUMMARY);
        }

        const movementsPayload = movementsRes.data as
          | (RpcResult<CashMovement[]> & {
              pagination?: { limit?: number; offset?: number; total?: number };
            })
          | CashMovement[]
          | null;

        const incoming = Array.isArray(movementsPayload)
          ? movementsPayload
          : movementsPayload && Array.isArray(movementsPayload.data)
            ? movementsPayload.data
            : [];

        const totalFromRpc =
          !Array.isArray(movementsPayload) &&
          typeof movementsPayload?.pagination?.total === "number"
            ? movementsPayload.pagination.total
            : incoming.length;

        setMovements((prev) => {
          if (!append) return incoming;
          const seen = new Set(prev.map((m) => `${m.source}-${m.id}`));
          const uniqueNext = incoming.filter(
            (m) => !seen.has(`${m.source}-${m.id}`),
          );
          return [...prev, ...uniqueNext];
        });

        setPagination({
          limit:
            !Array.isArray(movementsPayload) &&
            movementsPayload?.pagination?.limit
              ? movementsPayload.pagination.limit
              : pageLimit,
          offset: pageOffset,
          total: totalFromRpc,
        });

        const closuresPayload = closuresRes.data as
          | RpcResult<CashClosure[]>
          | CashClosure[]
          | null;
        if (Array.isArray(closuresPayload)) {
          setClosures(closuresPayload);
        } else if (closuresPayload && Array.isArray(closuresPayload.data)) {
          setClosures(closuresPayload.data);
        } else {
          setClosures([]);
        }
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Error al cargar los datos de caja."));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filters, pagination.limit],
  );

  const handleLoadMore = useCallback(() => {
  if (loadingMore || movements.length >= pagination.total) return;
  fetchCashData(filters, movements.length, pagination.limit, true);
}, [
  fetchCashData,
  filters,
  loadingMore,
  movements.length,
  pagination.limit,
  pagination.total,
]);


  useEffect(() => {
    fetchCashData(filters);
  }, [fetchCashData, filters]);

  const updateFilters = useCallback((partial: Partial<CashFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    fetchCashData(DEFAULT_FILTERS, 0, pagination.limit);
  }, []);

  const createExpense = useCallback(
    async (input: CreateExpenseInput): Promise<RpcResult> => {
      setSubmitting(true);
      setError(null);

      try {
        const { data, error: rpcError } = await supabase
          .schema(CASH_SCHEMA)
          .rpc("create_cash_expense", {
            p_description: input.description,
            p_category: input.category,
            p_payment_method: input.payment_method,
            p_amount: input.amount,
          });

        if (rpcError) throw rpcError;

        const result = (data as RpcResult | null) ?? { success: true };
        if (!result.success) {
          return {
            success: false,
            message: result.message || "No se pudo registrar el egreso.",
          };
        }

        await fetchCashData(filters);
        return {
          success: true,
          message: result.message || "Egreso registrado con éxito.",
          data: result.data,
        };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Error inesperado al registrar el egreso.",
        );
        setError(message);
        return { success: false, message };
      } finally {
        setSubmitting(false);
      }
    },
    [fetchCashData, filters],
  );

  const closeCash = useCallback(
    async (input: CreateCashClosureInput): Promise<RpcResult<CashClosure>> => {
      setSubmitting(true);
      setError(null);

      try {
        const { data, error: rpcError } = await supabase
          .schema(CASH_SCHEMA)
          .rpc("create_cash_closure", {
            p_opened_at: input.opened_at ?? null,
            p_opening_cash: input.opening_cash ?? 0,
            p_counted_cash: input.counted_cash,
            p_notes: input.notes ?? null,
          });

        if (rpcError) throw rpcError;

        const result = (data as RpcResult<CashClosure> | null) ?? {
          success: true,
        };
        if (!result.success) {
          return {
            success: false,
            message: result.message || "No se pudo realizar el cierre de caja.",
          };
        }

        await fetchCashData(filters);
        return {
          success: true,
          message: result.message || "Cierre de caja registrado.",
          data: result.data,
        };
      } catch (err: unknown) {
        const message = getErrorMessage(
          err,
          "Error inesperado al cerrar la caja.",
        );
        setError(message);
        return { success: false, message };
      } finally {
        setSubmitting(false);
      }
    },
    [fetchCashData, filters],
  );

  return {
    filters,
    updateFilters,
    resetFilters,
    summary,
    movements,
    closures,
    loading,
    submitting,
    error,
    loadingMore,
    pagination,
    refresh: () => fetchCashData(filters),
    createExpense,
    closeCash,
    handleLoadMore,
  };
}
