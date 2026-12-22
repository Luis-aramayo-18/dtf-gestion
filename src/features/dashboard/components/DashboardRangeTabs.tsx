import { motion } from "framer-motion";
import type { DashboardRange } from "../types/dashboard";

const RANGES: { id: DashboardRange; label: string }[] = [
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "month", label: "Este mes" },
  { id: "prev_month", label: "Mes ant." },
];

interface DashboardRangeTabsProps {
  value: DashboardRange;
  onChange: (range: DashboardRange) => void;
}

export function DashboardRangeTabs({
  value,
  onChange,
}: DashboardRangeTabsProps) {
  return (
    <div className="inline-flex p-1 rounded-xl bg-gray-100/90 dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800">
      {RANGES.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              active
                ? "text-white"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="dashboardRangePill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-orange-600 shadow-xs"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}