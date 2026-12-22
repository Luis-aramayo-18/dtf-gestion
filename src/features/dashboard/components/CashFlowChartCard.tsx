import { BarChart3 } from "lucide-react";
import type { CashFlowPoint } from "../types/dashboard";

interface CashFlowChartCardProps {
  points: CashFlowPoint[];
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function CashFlowChartCard({
  points,
  loading = false,
}: CashFlowChartCardProps) {
  const maxVal = Math.max(
    1,
    ...points.flatMap((p) => [p.income, p.expense]),
  );

  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Ingresos vs. Egresos
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Evolución del flujo en el período
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Ingresos
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            Egresos
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-44 rounded-xl bg-gray-100 dark:bg-gray-800/70 animate-pulse" />
      ) : points.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
          <BarChart3 size={22} className="text-gray-300 dark:text-gray-700 mb-2" />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Sin movimientos para graficar en este rango.
          </p>
        </div>
      ) : (
        <div className="h-48 flex items-end gap-2 pt-4">
          {points.map((point) => {
            const incomeHeight = Math.max(
              point.income > 0 ? 6 : 0,
              Math.round((point.income / maxVal) * 100),
            );
            const expenseHeight = Math.max(
              point.expense > 0 ? 6 : 0,
              Math.round((point.expense / maxVal) * 100),
            );

            return (
              <div
                key={point.label}
                className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 min-w-0"
              >
                <div className="w-full flex-1 flex items-end justify-center gap-1">
                  <div
                    title={`Ingresos: ${formatCurrency(point.income)}`}
                    className="w-full max-w-3.5 rounded-t-md bg-emerald-500/90 hover:bg-emerald-500 transition-all duration-300"
                    style={{ height: `${incomeHeight}%` }}
                  />
                  <div
                    title={`Egresos: ${formatCurrency(point.expense)}`}
                    className="w-full max-w-3.5 rounded-t-md bg-red-400/90 hover:bg-red-400 transition-all duration-300"
                    style={{ height: `${expenseHeight}%` }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 truncate max-w-full">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}