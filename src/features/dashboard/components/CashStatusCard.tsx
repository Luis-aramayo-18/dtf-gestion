import { WalletCards, ArrowUpRight, Printer, ClipboardList } from "lucide-react";
import type { CurrentCashSnapshot } from "../types/dashboard";

interface CashStatusCardProps {
  cash: CurrentCashSnapshot;
  loading?: boolean;
  onNavigate?: (path: string) => void;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function CashStatusCard({
  cash,
  loading = false,
  onNavigate,
}: CashStatusCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Caja actual
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Saldo disponible del turno vigente
            </p>
          </div>
          <span className="p-2 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
            <WalletCards size={16} />
          </span>
        </div>

        {loading ? (
          <div className="h-20 rounded-xl bg-gray-100 dark:bg-gray-800/70 animate-pulse" />
        ) : (
          <div className="bg-gray-50/90 dark:bg-gray-950/70 border border-gray-200/70 dark:border-gray-800/80 rounded-xl p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">
                Efectivo esperado
              </span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                {formatCurrency(cash.expected_cash)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">
                Transferencias netas
              </span>
              <span className="font-medium text-gray-800 dark:text-gray-200 tabular-nums">
                {formatCurrency(cash.expected_transfer)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Accesos rápidos */}
      <div className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
          Accesos rápidos
        </p>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.("/cash")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-950/40 hover:border-orange-500/40 text-xs font-medium text-gray-800 dark:text-gray-200 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <WalletCards size={14} className="text-orange-500" />
              Ir a Gestión de Caja
            </span>
            <ArrowUpRight size={14} className="text-gray-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("/orders")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-950/40 hover:border-orange-500/40 text-xs font-medium text-gray-800 dark:text-gray-200 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ClipboardList size={14} className="text-sky-500" />
              Ir a Órdenes
            </span>
            <ArrowUpRight size={14} className="text-gray-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("/services")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-950/40 hover:border-orange-500/40 text-xs font-medium text-gray-800 dark:text-gray-200 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Printer size={14} className="text-emerald-500" />
              Ir a Servicios
            </span>
            <ArrowUpRight size={14} className="text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
}