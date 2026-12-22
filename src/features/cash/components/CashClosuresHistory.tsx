import { WalletCards, CheckCircle2, AlertTriangle } from "lucide-react";
import type { CashClosure } from "../types/cash";

export interface CashClosureItem {
  id: string;
  closed_at: string;
  opening_cash: number;
  expected_cash: number;
  counted_cash: number;
  difference: number;
  notes?: string | null;
}

interface CashClosuresHistoryProps {
  closures: CashClosure[];
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateTime(isoString: string): { date: string; time: string } {
  const d = new Date(isoString);
  return {
    date: d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" }),
    time: d.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function DifferenceBadge({ difference }: { difference: number }) {
  if (difference === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
        <CheckCircle2 size={12} />
        Cuadra
      </span>
    );
  }

  if (difference > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 tabular-nums">
        <AlertTriangle size={12} />+{formatCurrency(difference)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 tabular-nums">
      <AlertTriangle size={12} />
      {formatCurrency(difference)}
    </span>
  );
}

export function CashClosuresHistory({
  closures,
  loading = false,
}: CashClosuresHistoryProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-11 rounded-xl bg-gray-100 dark:bg-gray-800/70 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (closures.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/50 py-10 px-4 text-center">
        <div className="mx-auto mb-2.5 h-9 w-9 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
          <WalletCards size={18} />
        </div>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
          Todavía no hay cierres registrados
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Cuando cierres un turno, el arqueo quedará guardado acá.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
      {/* Vista escritorio: tabla limpia */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800/80 text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
              <th className="py-3 px-4">Fecha / Hora</th>
              <th className="py-3 px-4 text-right">Cambio</th>
              <th className="py-3 px-4 text-right">Esperado</th>
              <th className="py-3 px-4 text-right">Contado</th>
              <th className="py-3 px-4 text-right">Diferencia</th>
              <th className="py-3 px-4">Nota</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800/70 text-xs">
            {closures.map((item) => {
              const { date, time } = formatDateTime(item.closed_at);
              const diff = Number((item.counted_cash - item.expected_cash).toFixed(2));
              return (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors"
                >
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {date}
                    </span>
                    <span className="ml-2 text-gray-400 dark:text-gray-500 tabular-nums">
                      {time}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-500 dark:text-gray-400 tabular-nums">
                    {formatCurrency(item.opening_cash)}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                    {formatCurrency(item.expected_cash)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white tabular-nums">
                    {formatCurrency(item.counted_cash)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <DifferenceBadge difference={diff} />
                  </td>
                  <td className="py-3 px-4 max-w-55 truncate text-gray-500 dark:text-gray-400">
                    {item.notes || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Vista móvil: lista compacta sin scroll horizontal */}
      <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-800/70">
        {closures.map((item) => {
          const { date, time } = formatDateTime(item.closed_at);
          const diff = Number((item.counted_cash - item.expected_cash).toFixed(2));
          return (
            <div key={item.id} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {date}
                  </span>
                  <span className="ml-1.5 text-gray-400 tabular-nums">
                    {time}
                  </span>
                </div>
                <DifferenceBadge difference={diff} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 dark:bg-gray-950/60 rounded-xl p-2.5 border border-gray-200/60 dark:border-gray-800/80">
                <div>
                  <span className="block text-[11px] text-gray-400">
                    Esperado
                  </span>
                  <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
                    {formatCurrency(item.expected_cash)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-gray-400">
                    Contado
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
                    {formatCurrency(item.counted_cash)}
                  </span>
                </div>
              </div>

              {item.notes && (
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                  {item.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}