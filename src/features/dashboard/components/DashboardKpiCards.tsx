import {
  TrendingUp,
  TrendingDown,
  ClipboardList,
  Ruler,
} from "lucide-react";
import type { DashboardKpis } from "../types/dashboard";

interface DashboardKpiCardsProps {
  kpis: DashboardKpis;
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function DashboardKpiCards({
  kpis,
  loading = false,
}: DashboardKpiCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const net = kpis.income_total - kpis.expense_total;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Ingresos */}
      <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Ingresos
          </span>
          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <TrendingUp size={15} />
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
          {formatCurrency(kpis.income_total)}
        </p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
          Efvo. {formatCurrency(kpis.income_cash)} · Transf.{" "}
          {formatCurrency(kpis.income_transfer)}
        </p>
      </div>

      {/* Egresos */}
      <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Egresos
          </span>
          <span className="p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
            <TrendingDown size={15} />
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
          {formatCurrency(kpis.expense_total)}
        </p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
          Resultado neto:{" "}
          <span
            className={
              net >= 0
                ? "text-emerald-600 dark:text-emerald-400 font-medium"
                : "text-red-600 dark:text-red-400 font-medium"
            }
          >
            {net >= 0 ? "+" : ""}
            {formatCurrency(net)}
          </span>
        </p>
      </div>

      {/* Órdenes */}
      <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Órdenes
          </span>
          <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <ClipboardList size={15} />
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
          {kpis.orders_total}
        </p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
          {kpis.orders_pending > 0 ? (
            <span className="text-orange-600 dark:text-orange-400 font-medium">
              {kpis.orders_pending} en curso / pendientes
            </span>
          ) : (
            "Sin órdenes pendientes"
          )}
        </p>
      </div>

      {/* Metros producidos */}
      <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Metros totales
          </span>
          <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
            <Ruler size={15} />
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
          {Number(kpis.meters_total || 0).toLocaleString("es-AR", {
            maximumFractionDigits: 2,
          })}{" "}
          <span className="text-sm font-medium text-gray-400">m</span>
        </p>
        <p className="text-[11px] text-gray-500 dark:text-gray-400">
          Volumen impreso en el período
        </p>
      </div>
    </div>
  );
}