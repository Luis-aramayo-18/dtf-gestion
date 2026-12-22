import { motion } from "framer-motion";
import { ArrowLeftRight, WalletCards } from "lucide-react";

export type CashTab = "movements" | "closures";

interface CashViewTabsProps {
  activeTab: CashTab;
  onChange: (tab: CashTab) => void;
  closuresCount?: number;
}

export function CashTabs({
  activeTab,
  onChange,
  closuresCount,
}: CashViewTabsProps) {
  return (
    <div className="inline-flex p-1 rounded-xl bg-gray-100/90 dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800">
      <button
        type="button"
        onClick={() => onChange("movements")}
        className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          activeTab === "movements"
            ? "text-white"
            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        {activeTab === "movements" && (
          <motion.span
            layoutId="cashActiveTabPill"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-lg bg-orange-600 shadow-xs"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          <ArrowLeftRight size={14} />
          Movimientos
        </span>
      </button>

      <button
        type="button"
        onClick={() => onChange("closures")}
        className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          activeTab === "closures"
            ? "text-white"
            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        {activeTab === "closures" && (
          <motion.span
            layoutId="cashActiveTabPill"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-lg bg-orange-600 shadow-xs"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          <WalletCards size={14} />
          Historial de cierres
          {typeof closuresCount === "number" && closuresCount > 0 && (
            <span
              className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                activeTab === "closures"
                  ? "bg-white/20 text-white"
                  : "bg-gray-200/80 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
              }`}
            >
              {closuresCount}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}