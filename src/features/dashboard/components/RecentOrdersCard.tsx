import { ArrowUpRight } from "lucide-react";
import type { RecentOrderItem } from "../types/dashboard";

interface RecentOrdersCardProps {
  orders: RecentOrderItem[];
  loading?: boolean;
  onViewAll?: () => void;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function RecentOrdersCard({
  orders,
  loading = false,
  onViewAll,
}: RecentOrdersCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800/80">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Últimas órdenes
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Pedidos recientes del taller
          </p>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            Ver todas
            <ArrowUpRight size={14} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-4 space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-11 rounded-xl bg-gray-100 dark:bg-gray-800/70 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 text-center text-xs text-gray-500 dark:text-gray-400">
          No hay órdenes recientes en este período.
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800/70">
          {orders.map((order) => (
            <div
              key={order.id}
              className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                  {order.customer_name}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate tabular-nums">
                  {order.service_name} ·{" "}
                  {order.meters.toLocaleString("es-AR", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  m
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white tabular-nums">
                  {formatCurrency(order.total_amount)}
                </p>
                <span className="text-[10px] uppercase tracking-wide text-gray-400">
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}