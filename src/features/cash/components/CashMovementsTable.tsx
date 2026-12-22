import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import type { CashMovement } from "../types/cash";

import { Spinner } from "../../loading/components/Spinner";

interface CashMovementsTableProps {
  movements: CashMovement[];
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  totalCount?: number;
  onLoadMore?: () => void;
}

const PAYMENT_STYLES: Record<
  "cash" | "transfer",
  { label: string; style: string }
> = {
  cash: {
    label: "Efectivo",
    style:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  transfer: {
    label: "Transferencia",
    style: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
};

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(dateStr: string): string {
  const normalized = dateStr.includes("T")
    ? dateStr
    : dateStr.replace(" ", "T");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  return parsed.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function CashMovementsTable({
  movements,
  loading,
  loadingMore = false,
  hasMore = false,
  totalCount,
  onLoadMore,
}: CashMovementsTableProps) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 flex flex-col items-center justify-center gap-3">
        <Spinner size="md" />
      </div>
    );
  }

  if (movements.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          No hay movimientos registrados
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Probá cambiar los filtros de fecha o registrá un nuevo egreso.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/50 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <th className="py-3.5 px-4">Fecha</th>
              <th className="py-3.5 px-4">Tipo</th>
              <th className="py-3.5 px-4">Categoría</th>
              <th className="py-3.5 px-4">Descripción</th>
              <th className="py-3.5 px-4">Método</th>
              <th className="py-3.5 px-4 text-right">Monto</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
            {movements.map((mov) => {
              const isIncome = mov.type === "income";
              const methodBadge = PAYMENT_STYLES[mov.payment_method];

              return (
                <tr
                  key={`${mov.source}-${mov.id}`}
                  className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors"
                >
                  {/* Fecha */}
                  <td className="py-3.5 px-4 align-middle text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {formatShortDate(mov.created_at)}
                  </td>

                  {/* Tipo */}
                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    {isIncome ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <ArrowDownLeft size={13} />
                        Ingreso
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                        <ArrowUpRight size={13} />
                        Egreso
                      </span>
                    )}
                  </td>

                  {/* Categoría */}
                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      {mov.category}
                    </span>
                  </td>

                  {/* Descripción */}
                  <td className="py-3.5 px-4 align-middle font-medium text-gray-900 dark:text-white">
                    {mov.description}
                  </td>

                  {/* Método de pago */}
                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    {methodBadge ? (
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${methodBadge.style}`}
                      >
                        {methodBadge.label}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>

                  {/* Monto */}
                  <td
                    className={`py-3.5 px-4 align-middle text-right font-semibold tabular-nums whitespace-nowrap ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(mov.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer con contador y botón Ver más */}
      {(hasMore || typeof totalCount === "number") && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/40 dark:bg-gray-950/30">
          <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
            {typeof totalCount === "number"
              ? `Mostrando ${movements.length} de ${totalCount} movimientos`
              : `Mostrando ${movements.length} movimientos`}
          </span>

          {hasMore && onLoadMore && (
            <button
              type="button"
              disabled={loadingMore}
              onClick={onLoadMore}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-orange-500/40 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loadingMore ? (
                <>
                  <Loader2 size={14} className="animate-spin text-orange-500" />
                  <span>Cargando...</span>
                </>
              ) : (
                <>
                  <ChevronDown size={14} />
                  <span>Ver más</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
