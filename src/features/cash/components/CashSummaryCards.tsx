import {
  Banknote,
  ArrowRightLeft,
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";
import type { CashSummary } from "../types/cash";

interface CashSummaryCardsProps {
  summary: CashSummary;
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function CashSummaryCards({ summary, loading }: CashSummaryCardsProps) {
  const cards = [
    {
      label: "Efectivo en caja",
      value: summary.expected_cash,
      subtext: `Ing. ${formatCurrency(summary.income_cash)} · Egr. ${formatCurrency(summary.expense_cash)}`,
      icon: Banknote,
      accent: "text-emerald-600 dark:text-emerald-400",
      badgeBg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Transferencias",
      value: summary.expected_transfer,
      subtext: `Ing. ${formatCurrency(summary.income_transfer)} · Egr. ${formatCurrency(summary.expense_transfer)}`,
      icon: ArrowRightLeft,
      accent: "text-sky-600 dark:text-sky-400",
      badgeBg: "bg-sky-500/10 border-sky-500/20",
    },
    {
      label: "Total Ingresos",
      value: summary.total_income,
      subtext: "Cobros de pedidos",
      icon: TrendingUp,
      accent: "text-gray-900 dark:text-white",
      badgeBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Total Egresos",
      value: summary.total_expenses,
      subtext: "Gastos operativos",
      icon: TrendingDown,
      accent: "text-red-600 dark:text-red-400",
      badgeBg: "bg-red-500/10 border-red-500/20",
    },
    {
      label: "Saldo Neto",
      value: summary.net_balance,
      subtext: "Ingresos - Egresos",
      icon: Wallet,
      accent: "text-orange-600 dark:text-orange-400",
      badgeBg: "bg-orange-500/10 border-orange-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {card.label}
              </span>
              <span
                className={`p-2 rounded-xl border ${card.badgeBg} ${card.accent}`}
              >
                <Icon size={16} />
              </span>
            </div>

            <div
              className={`mt-3 text-xl font-bold tabular-nums ${
                loading
                  ? "opacity-50"
                  : card.accent
              }`}
            >
              {formatCurrency(card.value)}
            </div>

            <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500 truncate">
              {card.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
}