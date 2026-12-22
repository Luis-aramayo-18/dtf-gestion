import { useState, useEffect, useCallback } from "react";
import type { DashboardData, DashboardRange } from "../types/dashboard";

import { supabase } from "../../../lib/supabase/supabaseClient";

const EMPTY_DASHBOARD: DashboardData = {
  kpis: {
    income_total: 0,
    income_cash: 0,
    income_transfer: 0,
    expense_total: 0,
    orders_total: 0,
    orders_pending: 0,
    meters_total: 0,
  },
  services: [],
  cash_flow: [],
  recent_orders: [],
  current_cash: {
    expected_cash: 0,
    expected_transfer: 0,
    last_closed_at: null,
    last_difference: null,
  },
};

export function useDashboard() {
  const [range, setRange] = useState<DashboardRange>("month");
  const [data, setData] = useState<DashboardData>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (selectedRange: DashboardRange) => {
    setLoading(true);
    setError(null);

    try {
      const { data: result, error: rpcError } = await supabase
        .schema("dashboard_rpc")
        .rpc("get_summary", { p_range: selectedRange });

      if (rpcError) throw rpcError;

      setData((result as DashboardData) ?? EMPTY_DASHBOARD);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los datos del dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(range);
  }, [range, fetchDashboard]);

  return {
    range,
    setRange,
    data,
    loading,
    error,
    refresh: () => fetchDashboard(range),
  };
}
